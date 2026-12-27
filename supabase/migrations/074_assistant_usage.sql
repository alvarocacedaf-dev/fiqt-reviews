-- Only counters and a fingerprint of the latest message are retained.
create table if not exists public.assistant_usage (
 user_id uuid primary key references auth.users(id) on delete cascade,
 recent timestamptz[] not null default '{}',
 strikes timestamptz[] not null default '{}',
 last_key text, last_at timestamptz, reason text, blocked_until timestamptz
);
alter table public.assistant_usage enable row level security;
revoke all on public.assistant_usage from public,anon,authenticated;
grant select(user_id,reason,blocked_until,strikes),delete on public.assistant_usage to authenticated;
drop policy if exists owner_usage on public.assistant_usage;
create policy owner_usage on public.assistant_usage to authenticated using(public.is_owner());

create or replace function public.assistant_reason(q text) returns text
language sql immutable set search_path='' as $$
 select case
 when s ~ '^(eres (un |una )?|que |pinche )?(idiota|imbecil|estupido|inutil|mierda|tarado|tonto|maldito|hijo de puta|vete a la mierda|callate)( de mierda)?$' then 'Insulto'
 when s ~ '^(me amas|me quieres|casate conmigo|dame un beso|quieres ser mi (novia|novio|pareja)|se mi (novia|novio))$' then 'Conversación romántica'
 when s ~ '^(te gusta jugar( videojuegos)?|jugamos|quieres jugar|juguemos( a algo)?|cuenta(me)? (otro |un )?(chiste|cuento|chisme)|hazme reir|dime (otro |un )?chiste|cantame( una cancion)?|baila|jaj(a|ja)+|xd(xd)+)$' then 'Entretenimiento'
 end
 from (select regexp_replace(trim(regexp_replace(translate(lower(q),'áéíóúü','aeiouu'),'[^a-z0-9ñ]+',' ','g')), '^(hola |oye |rigoberto |por favor )+| (rigoberto|por favor|porfa)$','','g') s) x
$$;

create or replace function public.assistant_check(p_question text) returns jsonb
language plpgsql security definer set search_path='' as $$
declare
 u public.assistant_usage%rowtype;
 who uuid := auth.uid();
 t timestamptz;
 k text;
 r text;
 pause interval;
 status text := 'ok';
begin
 if who is null or p_question is null or length(trim(p_question)) not between 1 and 250 then
   raise exception 'Pregunta inválida' using errcode='22023';
 end if;
 insert into public.assistant_usage(user_id) values(who) on conflict do nothing;
 select * into u from public.assistant_usage where user_id=who for update;
 t := clock_timestamp();
 if u.blocked_until > t then return jsonb_build_object('status','blocked','until',u.blocked_until); end if;
 u.blocked_until := null;
 u.recent := array(select a from unnest(u.recent) a where a > t - interval '1 minute');
 if cardinality(u.recent)>=10 then return jsonb_build_object('status','rate'); end if;
 u.recent := array_append(u.recent,t);
 u.strikes := array(select a from unnest(u.strikes) a where a > t - interval '10 minutes');
 k := md5(who::text || lower(trim(regexp_replace(p_question,'[[:space:]¿?¡!]+',' ','g'))));
 r := public.assistant_reason(p_question);
 if r is not null then
   u.strikes := array_append(u.strikes,t);
   u.reason := r;
   status := case when cardinality(u.strikes)>=3 then 'warning' else 'reminder' end;
   pause := case when cardinality(u.strikes)>=12 then interval '24 hours'
                 when cardinality(u.strikes)=8 then interval '1 hour'
                 when cardinality(u.strikes)=5 then interval '15 minutes' end;
   if pause is not null then
     status := 'blocked';
     u.blocked_until := t + pause;
     -- Freeze the rolling window while suspended.
     u.strikes := array(select a + pause from unnest(u.strikes) a);
   end if;
 elsif u.last_key=k and u.last_at > t - interval '15 seconds' then
   status := 'repeat';
 end if;
 update public.assistant_usage set recent=u.recent,strikes=u.strikes,reason=u.reason,
   last_key=k,last_at=t,blocked_until=u.blocked_until where user_id=who;
 return jsonb_build_object('status',status,'until',u.blocked_until);
end;
$$;
revoke all on function public.assistant_check(text) from public,anon;
grant execute on function public.assistant_check(text) to authenticated;

-- Filter direct review submissions too, including upserts.
create or replace function public.assistant_review_filter() returns trigger
language plpgsql security definer set search_path='' as $$
begin
 if public.assistant_reason(new.question) is not null or exists(
   select 1 from public.assistant_usage where user_id=auth.uid() and blocked_until>now()
 ) then raise exception 'Consulta no admitida' using errcode='P0001'; end if;
 return new;
end;
$$;
drop trigger if exists assistant_review_guard on public.assistant_pending;
create trigger assistant_review_guard before insert on public.assistant_pending
for each row execute function public.assistant_review_filter();
