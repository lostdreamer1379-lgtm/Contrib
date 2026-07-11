-- Contrib schema
-- Run this in the Supabase SQL editor (or via `supabase db push`).

create extension if not exists "uuid-ossp";

-- ---------------------------------------------------------------------------
-- profiles  (mirrors auth.users; "users" table renamed to avoid clashing
-- with the built-in auth.users)
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text not null,
  avatar_url text,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Profiles are viewable by owner"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Profiles are editable by owner"
  on public.profiles for update
  using (auth.uid() = id);

create policy "Profiles are insertable by owner"
  on public.profiles for insert
  with check (auth.uid() = id);

-- Auto-create a profile row whenever a new auth user signs up.
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, username, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'username', split_part(new.email, '@', 1)),
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$ language plpgsql security definer set search_path = public;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ---------------------------------------------------------------------------
-- habits
-- ---------------------------------------------------------------------------
create table if not exists public.habits (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  category text not null default 'Other',
  icon text not null default 'Target',
  color text not null default '#3FE573',
  created_at timestamptz not null default now(),
  archived boolean not null default false
);

create index if not exists habits_user_id_idx on public.habits (user_id);

alter table public.habits enable row level security;

create policy "Habits are viewable by owner"
  on public.habits for select
  using (auth.uid() = user_id);

create policy "Habits are insertable by owner"
  on public.habits for insert
  with check (auth.uid() = user_id);

create policy "Habits are updatable by owner"
  on public.habits for update
  using (auth.uid() = user_id);

create policy "Habits are deletable by owner"
  on public.habits for delete
  using (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- contributions
-- ---------------------------------------------------------------------------
create table if not exists public.contributions (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users (id) on delete cascade,
  habit_id uuid not null references public.habits (id) on delete cascade,
  completed_date date not null,
  completed_at timestamptz not null default now(),
  -- one contribution per habit per day
  unique (habit_id, completed_date)
);

create index if not exists contributions_user_id_idx on public.contributions (user_id);
create index if not exists contributions_date_idx on public.contributions (completed_date);

alter table public.contributions enable row level security;

create policy "Contributions are viewable by owner"
  on public.contributions for select
  using (auth.uid() = user_id);

create policy "Contributions are insertable by owner"
  on public.contributions for insert
  with check (auth.uid() = user_id);

create policy "Contributions are updatable by owner"
  on public.contributions for update
  using (auth.uid() = user_id);

create policy "Contributions are deletable by owner"
  on public.contributions for delete
  using (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- Realtime
-- ---------------------------------------------------------------------------
alter publication supabase_realtime add table public.contributions;
alter publication supabase_realtime add table public.habits;

-- ---------------------------------------------------------------------------
-- Storage: avatars
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true)
on conflict (id) do nothing;

-- Anyone can view avatars (bucket is public), but only the owner (matched by
-- the first path segment, e.g. "<user_id>/avatar.jpg") can write their own.
create policy "Avatar images are publicly viewable"
  on storage.objects for select
  using (bucket_id = 'avatars');

create policy "Users can upload their own avatar"
  on storage.objects for insert
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Users can update their own avatar"
  on storage.objects for update
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Users can delete their own avatar"
  on storage.objects for delete
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
