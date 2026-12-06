# Discord sign-in and admin console setup (Supabase)

1. **Supabase project.** Create one at supabase.com. In the SQL editor run `supabase/schema.sql`, then `supabase/seed.sql` (this loads everyone currently on the site).
2. **Discord app.** discord.com/developers > New Application > OAuth2. Copy the Client ID and Client Secret. Add this redirect: `https://YOUR-PROJECT.supabase.co/auth/v1/callback`.
3. **Turn on Discord login.** Supabase > Authentication > Providers > Discord: paste the ID and secret. Under URL Configuration, add your site's `admin.html` address to Redirect URLs (and `http://localhost:PORT/admin.html` if you test locally).
4. **Get IDs.** Discord > Settings > Advanced > Developer Mode on. Right-click the server icon > Copy Server ID. Right-click each role (Server Settings > Roles) > Copy Role ID.
5. **Say which roles can edit.** SQL editor:
   `insert into role_access values ('ROLE_ID_1','admin'),('ROLE_ID_2','editor');`
   Admins can edit, delete and see the edit log. Editors can add and edit but not delete.
6. **Deploy the role check.** With the Supabase CLI: `supabase link`, `supabase secrets set GUILD_ID=YOUR_SERVER_ID`, `supabase functions deploy sync-roles`.
7. **Connect the site.** Put your project URL and anon key (Project Settings > API) in `config.js`. Never put the service role key anywhere in the site.
8. **Host the folder** on any static host, open `admin.html` and sign in.

If `config.js` is empty or Supabase is down, the public pages fall back to the data in `data.js`.
