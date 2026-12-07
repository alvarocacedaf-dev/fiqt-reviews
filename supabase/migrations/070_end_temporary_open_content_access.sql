-- End the temporary opening of content. All existing UI, API and RLS checks
-- now use the regular reward requirements again. Keep earned rewards,
-- selected courses, campaign beneficiaries, roles and moderation unchanged.
begin;
create or replace function public.has_open_content_access()
returns boolean language sql stable security invoker set search_path = public
as $$ select false $$;
revoke all on function public.has_open_content_access() from public, anon;
grant execute on function public.has_open_content_access() to authenticated;
commit;
