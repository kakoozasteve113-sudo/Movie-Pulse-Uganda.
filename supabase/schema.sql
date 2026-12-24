create table movies (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null, title text not null, year int,
  genre text not null check (genre in ('Action','Comedy','Drama','Horror','Romance','Thriller','Animation','Science Fiction','Adventure','Documentary')),
  media_type text not null default 'movie' check (media_type in ('movie','series')),
  vj text, runtime int, summary text, cast_list text[] default '{}',
  poster_url text, preview_url text, featured boolean default false,
  created_at timestamptz default now());
-- Full film file lives in the private "movies" bucket. Only the server can read this table.
create table movie_videos (movie_id uuid primary key references movies on delete cascade, file_path text not null);
create table favorites (
  user_id uuid references auth.users on delete cascade,
  movie_id uuid references movies on delete cascade,
  primary key (user_id, movie_id));
create table subscriptions (
  user_id uuid primary key references auth.users on delete cascade,
  plan text not null, expires_at timestamptz not null);
create table payments (
  id uuid primary key default gen_random_uuid(),
  tx_ref text unique not null, user_id uuid references auth.users on delete cascade,
  plan text, amount int, network text, phone text,
  status text not null default 'pending', created_at timestamptz default now());
create table downloads (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users on delete cascade,
  movie_id uuid references movies on delete cascade,
  created_at timestamptz default now());
alter table movies enable row level security;
alter table movie_videos enable row level security;
alter table favorites enable row level security;
alter table subscriptions enable row level security;
alter table payments enable row level security;
alter table downloads enable row level security;
create policy "anyone reads movies" on movies for select using (true);
create policy "own favorites read" on favorites for select using (auth.uid() = user_id);
create policy "own favorites add" on favorites for insert with check (auth.uid() = user_id);
create policy "own favorites remove" on favorites for delete using (auth.uid() = user_id);
create policy "own subscription read" on subscriptions for select using (auth.uid() = user_id);
create policy "own payments read" on payments for select using (auth.uid() = user_id);
insert into storage.buckets (id, name, public) values ('movies', 'movies', false), ('previews', 'previews', true) on conflict do nothing;
insert into movies (slug,title,year,genre,vj,runtime,summary,cast_list,featured) values
('kampala-run','Kampala Run',2025,'Action','Vj Ice P',112,'A boda rider races across the city with a stolen hard drive and one night to clear his name.','{"Amina Nakato","Brian Okello"}',true),
('boda-boda-wedding','Boda Boda Wedding',2025,'Comedy','Vj Emmy',96,'Forty riders promise to escort a bride to church on time. Nothing goes to plan.','{"Grace Atim","Joel Mugisha"}',false),
('rwenzori-rain','Rwenzori Rain',2025,'Drama','Vj Ice P',123,'Three siblings return to the mountains to settle their late father''s land.','{"Ruth Namubiru","David Ssemakula"}',false),
('night-in-mabira','Night in Mabira',2025,'Horror','Vj Emmy',98,'Campers hear singing from the forest after dark and realise they are not alone.','{"Peter Opio","Sarah Achieng"}',false);

create table ratings (
  user_id uuid references auth.users on delete cascade,
  movie_id uuid references movies on delete cascade,
  stars int not null check (stars between 1 and 5),
  primary key (user_id, movie_id));
alter table ratings enable row level security;
create policy "anyone reads ratings" on ratings for select using (true);
create policy "own rating add" on ratings for insert with check (auth.uid() = user_id);
create policy "own rating change" on ratings for update using (auth.uid() = user_id);
create view movie_ratings as select movie_id, round(avg(stars)::numeric, 1) as avg, count(*) as votes from ratings group by movie_id;
grant select on movie_ratings to anon, authenticated;
create table requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users on delete cascade,
  email text, title text not null, note text,
  created_at timestamptz default now());
alter table requests enable row level security;
create policy "send own request" on requests for insert with check (auth.uid() = user_id);
create policy "own requests read" on requests for select using (auth.uid() = user_id);

-- ===== UPGRADE: discovery, profiles, watch history, statistics =====
alter table movies add column if not exists language text default 'English';
alter table movies add column if not exists origin text default 'International' check (origin in ('Ugandan', 'International'));
alter table movies add column if not exists trailer_url text;
alter table movies add column if not exists subtitle_url text;
alter table movies add column if not exists cast_text text;
create function set_cast_text() returns trigger language plpgsql as $$
begin new.cast_text := array_to_string(new.cast_list, ' '); return new; end $$;
create trigger movies_cast_text before insert or update on movies for each row execute function set_cast_text();
update movies set cast_text = array_to_string(cast_list, ' ');
update movies set origin = 'Ugandan' where slug in ('kampala-run', 'boda-boda-wedding', 'rwenzori-rain');
create table profiles (user_id uuid primary key references auth.users on delete cascade, display_name text, avatar_url text, created_at timestamptz default now());
create table watch_progress (
  user_id uuid references auth.users on delete cascade, movie_id uuid references movies on delete cascade,
  position int not null default 0, duration int not null default 0, updated_at timestamptz default now(),
  primary key (user_id, movie_id));
create table movie_views (id bigint generated always as identity primary key, movie_id uuid references movies on delete cascade, user_id uuid, created_at timestamptz default now());
alter table profiles enable row level security;
alter table watch_progress enable row level security;
alter table movie_views enable row level security;
create policy "own profile read" on profiles for select using (auth.uid() = user_id);
create policy "own profile add" on profiles for insert with check (auth.uid() = user_id);
create policy "own profile change" on profiles for update using (auth.uid() = user_id);
create policy "own progress read" on watch_progress for select using (auth.uid() = user_id);
create policy "own progress add" on watch_progress for insert with check (auth.uid() = user_id);
create policy "own progress change" on watch_progress for update using (auth.uid() = user_id);
create policy "log a view" on movie_views for insert with check (user_id is null or auth.uid() = user_id);
create function movie_stats(days int) returns table (movie_id uuid, total bigint) language sql security definer set search_path = public as $$
  select v.movie_id, count(*) from movie_views v where v.created_at > now() - make_interval(days => days) group by v.movie_id order by count(*) desc limit 20 $$;
create function storage_usage() returns table (bucket text, files bigint, bytes bigint) language sql security definer set search_path = public, storage as $$
  select bucket_id, count(*), coalesce(sum((metadata ->> 'size')::bigint), 0) from storage.objects group by bucket_id $$;
revoke execute on function storage_usage() from public, anon, authenticated;
grant execute on function storage_usage() to service_role;
insert into storage.buckets (id, name, public) values ('avatars', 'avatars', true), ('posters', 'posters', true) on conflict do nothing;
