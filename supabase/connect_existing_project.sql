-- Movie Pulse Uganda: safe connection upgrade for an EXISTING Supabase project.
-- Run this in Supabase Dashboard -> SQL Editor -> New query.
-- This does not delete movies, users, subscriptions, or favorites.

-- Movie fields used by the admin dashboard and category filters.
alter table public.movies add column if not exists media_type text not null default 'movie';
alter table public.movies add column if not exists language text default 'English';
alter table public.movies add column if not exists origin text default 'International';
alter table public.movies add column if not exists trailer_url text;
alter table public.movies add column if not exists subtitle_url text;
alter table public.movies add column if not exists cast_text text;

-- Keep the genre list in step with the website's menu.
alter table public.movies drop constraint if exists movies_genre_check;
alter table public.movies add constraint movies_genre_check
  check (genre in ('Action','Comedy','Drama','Horror','Romance','Thriller','Animation','Science Fiction','Adventure','Documentary','Ugandan','VJ Translated'));
alter table public.movies drop constraint if exists movies_media_type_check;
alter table public.movies add constraint movies_media_type_check check (media_type in ('movie','series'));

-- Profiles are created automatically when a new user signs up.
create table if not exists public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  avatar_url text,
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
drop policy if exists "own profile read" on public.profiles;
drop policy if exists "own profile add" on public.profiles;
drop policy if exists "own profile change" on public.profiles;
create policy "own profile read" on public.profiles for select using (auth.uid() = user_id);
create policy "own profile add" on public.profiles for insert with check (auth.uid() = user_id);
create policy "own profile change" on public.profiles for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

create or replace function public.create_profile_for_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (user_id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'display_name', split_part(coalesce(new.email, ''), '@', 1)))
  on conflict (user_id) do nothing;
  return new;
end;
$$;
drop trigger if exists on_auth_user_created_profile on auth.users;
create trigger on_auth_user_created_profile after insert on auth.users
for each row execute procedure public.create_profile_for_new_user();

-- User-owned favorites. RLS ensures a user can only read/change their own rows.
create table if not exists public.favorites (
  user_id uuid not null references auth.users(id) on delete cascade,
  movie_id uuid not null references public.movies(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, movie_id)
);
alter table public.favorites enable row level security;
drop policy if exists "own favorites read" on public.favorites;
drop policy if exists "own favorites add" on public.favorites;
drop policy if exists "own favorites remove" on public.favorites;
create policy "own favorites read" on public.favorites for select using (auth.uid() = user_id);
create policy "own favorites add" on public.favorites for insert with check (auth.uid() = user_id);
create policy "own favorites remove" on public.favorites for delete using (auth.uid() = user_id);
grant select, insert, delete on public.favorites to authenticated;

-- Public movie catalogue; full video files remain private and are served by server routes.
alter table public.movies enable row level security;
drop policy if exists "anyone reads movies" on public.movies;
create policy "anyone reads movies" on public.movies for select to anon, authenticated using (true);
grant select on public.movies to anon, authenticated;

-- Ensure expected storage buckets exist. Do not make the full movies bucket public.
insert into storage.buckets (id, name, public)
values ('movies','movies',false), ('previews','previews',true), ('posters','posters',true)
on conflict (id) do nothing;

-- Helpful index for movie page discovery and user's favorites.
create index if not exists movies_created_at_idx on public.movies (created_at desc);
create index if not exists favorites_user_idx on public.favorites (user_id);
