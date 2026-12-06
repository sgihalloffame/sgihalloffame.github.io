# Discord sign-in and admin console setup (Supabase)

Only Discord account IDs you list can edit. The site never touches your Discord server, and there is no bot.

1. **Supabase project.** Create one at supabase.com. In the SQL editor run `supabase/schema.sql`, then `supabase/seed.sql` (this loads everyone currently on the site).
2. **Discord app.** discord.com/developers > New Application > OAuth2. Copy the Client ID and Client Secret. Add this redirect: `https://YOUR-PROJECT.supabase.co/auth/v1/callback`.
3. **Turn on Discord login.** Supabase > Authentication > Providers > Discord: paste the ID and secret. Under URL Configuration, add your site's `admin.html` address to Redirect URLs (and `http://localhost:PORT/admin.html` if you test locally).
4. **Get account IDs.** Discord > Settings > Advanced > Developer Mode on. Right-click a person (or yourself) > Copy User ID.
5. **List who can edit.** SQL editor, one row per person:
   `insert into allowed_users values ('123456789012345678','admin','Kayo'),('987654321098765432','editor','Fae');`
   The last value is just a label shown in the edit log. Admins can edit, delete and see the log. Editors can add and edit but not delete. To remove someone: `delete from allowed_users where discord_id='...';`
6. **Connect the site.** Put your project URL and anon key (Project Settings > API) in `config.js`. Never put the service role key anywhere in the site.
7. **Host the folder** on any static host, open `admin.html` and sign in.

Anyone can sign in with Discord, but they only get edit access if their ID is in `allowed_users`. If `config.js` is empty or Supabase is down, the public pages fall back to the data in `data.js`.
