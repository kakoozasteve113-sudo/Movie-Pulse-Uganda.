# Movie Pulse Uganda: setup

1. Supabase: create a project, open SQL Editor, paste and run `supabase/schema.sql`. Under Authentication, keep "Confirm email" turned on.
2. Flutterwave: create an account, finish business verification, turn on Uganda mobile money (MTN and Airtel).
   Settings, Webhooks: URL `https://your-domain.com/api/flutterwave-webhook` and a secret hash of your choice.
3. Copy `.env.example` to `.env.local` and fill in every value. Put YOUR email in `ADMIN_EMAILS`.
4. `npm install`, then `npm run dev`.
   TESTING: also run `supabase/demo.sql` in Supabase and keep `DEMO_MODE=true`. Payments are then simulated, every movie plays a free sample video, and as admin you can watch and download everything. Set `DEMO_MODE=false` before going live.
5. Sign up on the site with that same email FIRST, and confirm it. You are now the admin and will see an Admin link.
6. For each film, upload the full file to the `movies` bucket and a preview clip (5 minutes or less) to the `previews` bucket, then fill in /admin.
   Movie requests from users appear at the bottom of /admin.
7. Test a payment with Flutterwave test keys, then switch to live keys.
8. Deploy to Vercel with the same env vars, update the webhook URL, submit `/sitemap.xml` in Google Search Console.

WhatsApp button and footer use 0742 632 575. To change it, edit `lib/util.js`.

## Upgrade notes
- Run the whole of `supabase/schema.sql` again on a fresh project (it now includes profiles, watch history, view statistics and storage usage).
- Password reset: in Supabase, Authentication, URL Configuration, add `https://your-domain.com/reset-password` to Redirect URLs.
- Large films: Supabase lets you raise the file size limit (Storage settings) on paid plans, and files over 6 MB should use resumable (TUS) uploads, not ordinary uploads. Upload big films from your computer with a resumable uploader, or use a video host and paste its link in /admin.
- Admin dashboard: /admin has Overview (statistics, most watched, storage usage), Movies (edit and delete), Add movie, Users (grant or revoke plans) and Requests.
