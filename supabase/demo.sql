-- DEMO DATA for testing. Run once after schema.sql.
-- Every demo movie plays a public sample video (Big Buck Bunny, a free open movie by the Blender Foundation),
-- so you can test the 5-minute preview, full viewing and downloads.
-- If that link ever stops working, paste any other .mp4 web link in its place below.
update movies set preview_url = 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4' where preview_url is null;
insert into movie_videos (movie_id, file_path)
  select id, 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4' from movies
  on conflict (movie_id) do nothing;
