-- Run once in Supabase SQL Editor before deploying this upgrade.
-- Safe for existing movie rows: existing content defaults to movie.
alter table public.movies add column if not exists media_type text not null default 'movie';
alter table public.movies drop constraint if exists movies_genre_check;
alter table public.movies add constraint movies_genre_check check (genre in ('Action','Comedy','Drama','Horror','Romance','Thriller','Animation','Science Fiction','Adventure','Documentary'));
alter table public.movies drop constraint if exists movies_media_type_check;
alter table public.movies add constraint movies_media_type_check check (media_type in ('movie','series'));
