-- Run this once in Supabase: SQL Editor -> New query -> paste -> Run.
-- Two tables. Row Level Security (RLS) makes sure each user can only see and change their OWN rows.

-- 1) profiles: one row per user (created automatically when someone signs up)
create table if not exists public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  full_name   text,
  created_at  timestamptz not null default now()
);

-- 2) sessions: one row each time a user finishes a demo session
create table if not exists public.sessions (
  id          bigint generated always as identity primary key,
  user_id     uuid not null references auth.users (id) on delete cascade default auth.uid(),
  subject     int  not null check (subject between 1 and 9),   -- which recorded person (S1..S9)
  trials      int  not null check (trials > 0),                 -- trials the visitor played
  correct     int  not null check (correct >= 0),               -- trials the decoder got right
  accuracy    real not null check (accuracy between 0 and 1),   -- correct / trials
  created_at  timestamptz not null default now(),
  check (correct <= trials)
);
create index if not exists sessions_user_time on public.sessions (user_id, created_at desc);

-- Row Level Security
alter table public.profiles enable row level security;
alter table public.sessions enable row level security;

drop policy if exists "profiles: read own"   on public.profiles;
drop policy if exists "profiles: update own" on public.profiles;
create policy "profiles: read own"   on public.profiles for select using (auth.uid() = id);
create policy "profiles: update own" on public.profiles for update using (auth.uid() = id);

drop policy if exists "sessions: read own"   on public.sessions;
drop policy if exists "sessions: insert own" on public.sessions;
drop policy if exists "sessions: delete own" on public.sessions;
create policy "sessions: read own"   on public.sessions for select using (auth.uid() = user_id);
create policy "sessions: insert own" on public.sessions for insert with check (auth.uid() = user_id);
create policy "sessions: delete own" on public.sessions for delete using (auth.uid() = user_id);

-- Create a profile row automatically after sign-up (name comes from the sign-up form)
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, new.raw_user_meta_data ->> 'full_name');
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();
