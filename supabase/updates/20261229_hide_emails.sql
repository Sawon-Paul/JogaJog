-- For a project that already has JogaJog data. New projects get this from schema.sql.
-- Hides everyone's email address (and any phone number or birth date) in public.profiles from other people.
-- Put the new version of the site online first: the old version may read columns this hides.
-- It doesn't change or delete any rows. Safe to run twice.
begin;
revoke select on public.profiles from anon, authenticated;
grant select (id, full_name, avatar_url) on public.profiles to authenticated;

create or replace function public.find_by_email(address text) returns table (id uuid, full_name text, avatar_url text)
language sql stable security definer set search_path = '' as $$
  select p.id, p.full_name, p.avatar_url from public.profiles p
  where (select auth.uid()) is not null and lower(p.email) = lower(trim(address)) limit 1
$$;
revoke execute on function public.find_by_email from public, anon;
grant execute on function public.find_by_email to authenticated;
commit;
