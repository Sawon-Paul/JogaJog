-- Database setup for a NEW Supabase project.
-- Don't run this on a project that already has JogaJog data: its tables and rules may differ.

create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  email text,
  full_name text,
  avatar_url text,
  created_at timestamptz not null default now()
);

create table public.friends (
  id uuid primary key default gen_random_uuid(),
  user_id_1 uuid not null references public.profiles on delete cascade, -- sent the request
  user_id_2 uuid not null references public.profiles on delete cascade, -- received it
  status text not null default 'pending' check (status in ('pending', 'accepted')),
  created_at timestamptz not null default now(),
  check (user_id_1 <> user_id_2)
);
create unique index friends_one_per_pair on public.friends (least(user_id_1, user_id_2), greatest(user_id_1, user_id_2));

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references public.profiles on delete cascade,
  receiver_id uuid not null references public.profiles on delete cascade,
  content text not null check (char_length(content) between 1 and 4000),
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);
create index messages_received on public.messages (receiver_id, created_at desc);
create index messages_sent on public.messages (sender_id, created_at desc);

-- A profile for every new account, kept in step when the email changes
create function public.sync_profile() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, email, full_name) values (new.id, new.email, new.raw_user_meta_data ->> 'full_name')
  on conflict (id) do update set email = excluded.email;
  return new;
end $$;
create trigger on_account_change after insert or update of email on auth.users for each row execute function public.sync_profile();

alter table public.profiles enable row level security;
alter table public.friends enable row level security;
alter table public.messages enable row level security;

create policy "Signed-in people can find each other" on public.profiles for select to authenticated using (true);
create policy "Edit your own profile" on public.profiles for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy "See your own friendships" on public.friends for select to authenticated using ((select auth.uid()) in (user_id_1, user_id_2));
create policy "Send a request as yourself" on public.friends for insert to authenticated with check (user_id_1 = (select auth.uid()) and status = 'pending');
create policy "Accept a request sent to you" on public.friends for update to authenticated using (user_id_2 = (select auth.uid())) with check (user_id_2 = (select auth.uid()));
create policy "Leave a friendship or request" on public.friends for delete to authenticated using ((select auth.uid()) in (user_id_1, user_id_2));

create policy "Read your own messages" on public.messages for select to authenticated using ((select auth.uid()) in (sender_id, receiver_id));
create policy "Message your friends" on public.messages for insert to authenticated with check (
  sender_id = (select auth.uid()) and exists (
    select 1 from public.friends f where f.status = 'accepted'
      and ((f.user_id_1 = sender_id and f.user_id_2 = receiver_id) or (f.user_id_2 = sender_id and f.user_id_1 = receiver_id))));
create policy "Mark received messages as read" on public.messages for update to authenticated using (receiver_id = (select auth.uid())) with check (receiver_id = (select auth.uid()));

-- Other people's email addresses can't be read. Finding a friend by their full address still works.
revoke select on public.profiles from anon, authenticated;
grant select (id, full_name, avatar_url, created_at) on public.profiles to authenticated;
create or replace function public.find_by_email(address text) returns table (id uuid, full_name text, avatar_url text)
language sql stable security definer set search_path = '' as $$
  select p.id, p.full_name, p.avatar_url from public.profiles p
  where (select auth.uid()) is not null and lower(p.email) = lower(trim(address)) limit 1
$$;
revoke execute on function public.find_by_email from public, anon;
grant execute on function public.find_by_email to authenticated;

-- Only these columns can be changed after a row is created
revoke update on public.profiles, public.friends, public.messages from anon, authenticated;
grant update (full_name, avatar_url) on public.profiles to authenticated;
grant update (status) on public.friends to authenticated;
grant update (is_read) on public.messages to authenticated;

alter publication supabase_realtime add table public.messages, public.friends;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values ('avatars', 'avatars', true, 2097152, array['image/jpeg', 'image/png', 'image/webp']);
create policy "Upload your own picture" on storage.objects for insert to authenticated with check (bucket_id = 'avatars' and starts_with(name, (select auth.uid())::text || '-'));
