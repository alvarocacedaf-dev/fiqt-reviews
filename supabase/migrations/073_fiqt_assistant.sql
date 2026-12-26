-- The initial FAQ is bundled with the site. Store edits, pauses and new entries here.
create table if not exists public.assistant_entries (
  id text primary key check (length(id) between 1 and 64),
  question text not null check (length(trim(question)) between 3 and 250),
  answer text not null check (length(trim(answer)) between 3 and 1500),
  aliases text[] not null default '{}' check (cardinality(aliases) <= 40),
  path text,
  enabled boolean not null default true
);
create table if not exists public.assistant_pending (
  id uuid primary key default gen_random_uuid(),
  question text not null check (length(question) between 4 and 250),
  fingerprint text unique not null,
  hits integer not null default 1,
  last_seen timestamptz not null default now()
);
-- Separate counter for abuse prevention. No account identifier on questions.
create table if not exists public.assistant_limits (
  user_id uuid primary key references auth.users(id) on delete cascade,
  started_at timestamptz not null default now(),
  submissions int not null default 1
);
alter table public.assistant_entries enable row level security;
alter table public.assistant_pending enable row level security;
alter table public.assistant_limits enable row level security;
revoke all on public.assistant_entries, public.assistant_pending, public.assistant_limits from public, anon, authenticated;
grant select, insert, update on public.assistant_entries to authenticated;
grant select, delete on public.assistant_pending to authenticated;
drop policy if exists assistant_owner on public.assistant_entries;
create policy assistant_owner on public.assistant_entries to authenticated
  using (public.is_owner()) with check (public.is_owner());
drop policy if exists assistant_owner on public.assistant_pending;
create policy assistant_owner on public.assistant_pending to authenticated
  using (public.is_owner()) with check (public.is_owner());

-- Only the id is needed to suppress a paused starter entry.
create or replace function public.assistant_knowledge()
returns table(id text, question text, answer text, aliases text[], path text, enabled boolean)
language sql stable security definer set search_path = '' as $$
  select e.id, case when e.enabled then e.question else '' end,
    case when e.enabled then e.answer else '' end,
    case when e.enabled then e.aliases else '{}'::text[] end,
    case when e.enabled then e.path end, e.enabled
  from public.assistant_entries e where auth.uid() is not null;
$$;

create or replace function public.submit_assistant_question(p_question text)
returns boolean language plpgsql security definer set search_path = '' as $$
declare
  who uuid := auth.uid();
  clean text := trim(regexp_replace(p_question, '[[:space:]]+', ' ', 'g'));
  normalized text := trim(regexp_replace(lower(clean), '[^[:alnum:]]+', ' ', 'g'));
begin
  if who is null or clean is null or length(clean) not between 4 and 250
    or length(normalized) < 3 or clean ~* '@|https?://|www\.|([0-9][ .-]*){7}' then
    raise exception 'Revisa el texto y elimina los datos personales.' using errcode = '22023';
  end if;
  delete from public.assistant_limits where started_at < now() - interval '24 hours';
  insert into public.assistant_limits as l(user_id) values (who)
  on conflict (user_id) do update set
    submissions = case when l.started_at <= now() - interval '1 hour' then 1 else l.submissions + 1 end,
    started_at = case when l.started_at <= now() - interval '1 hour' then now() else l.started_at end
  where l.submissions < 10 or l.started_at <= now() - interval '1 hour';
  if not found then return false; end if;
  insert into public.assistant_pending as p(question, fingerprint) values (clean, normalized)
  on conflict (fingerprint) do update set hits = p.hits + 1, last_seen = now();
  return true;
end;
$$;

-- Resolving an inbox item and publishing the reviewed answer happen together.
create or replace function public.save_assistant_entry(p_entry jsonb, p_pending_id uuid default null)
returns void language plpgsql security invoker set search_path = '' as $$
begin
  if not coalesce(public.is_owner(), false) then raise insufficient_privilege; end if;
  if p_pending_id is not null then
    if (p_entry->>'enabled')::boolean is not true then raise exception 'Respuesta inactiva'; end if;
    delete from public.assistant_pending where id = p_pending_id;
    if not found then raise exception 'Pregunta ya atendida'; end if;
  end if;
  insert into public.assistant_entries(id, question, aliases, answer, path, enabled)
  values (p_entry->>'id', p_entry->>'question', array(select jsonb_array_elements_text(p_entry->'aliases')),
    p_entry->>'answer', p_entry->>'path', (p_entry->>'enabled')::boolean)
  on conflict (id) do update set question = excluded.question, answer = excluded.answer,
    aliases = excluded.aliases, path = excluded.path, enabled = excluded.enabled;
end;
$$;
revoke all on function public.assistant_knowledge(), public.submit_assistant_question(text),
  public.save_assistant_entry(jsonb, uuid) from public, anon, authenticated;
grant execute on function public.assistant_knowledge(), public.submit_assistant_question(text),
  public.save_assistant_entry(jsonb, uuid) to authenticated;
