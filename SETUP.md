# Going live: Supabase + Vercel (free tiers)

Total time: about 20 minutes. Everything below is in **your** name.

## 1. Supabase (database + sign-in)

1. Go to <https://supabase.com>, sign up with GitHub or Google, and create a **New project**.
   - Name: `crew-chennai` · Region: **South Asia (Mumbai)** · set a database password and keep it safe.
2. When it's ready, open **SQL Editor → New query**, paste the whole of [`supabase/schema.sql`](supabase/schema.sql), and click **Run**.
3. Optional, for testing: run [`supabase/seed.sql`](supabase/seed.sql) the same way to load the sample groups, people and races.
   Skip it (or delete those rows later) before launching for real, because the sample people are made up.
4. Open **Project Settings → API** and copy:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **anon public** key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   (The anon key is safe in the browser; row-level security protects the data. Never use the `service_role` key in the app.)

## 2. Google sign-in

1. In Google Cloud Console (<https://console.cloud.google.com>), create a project, then **APIs & Services → OAuth consent screen** (External, app name, your email).
2. **Credentials → Create credentials → OAuth client ID → Web application**.
   - Authorised redirect URI: `https://<your-project-ref>.supabase.co/auth/v1/callback` (shown in Supabase under Auth → Providers → Google).
3. Paste the Client ID and Secret into Supabase **Authentication → Providers → Google** and enable it.
4. In Supabase **Authentication → URL Configuration**, set **Site URL** to your live site (e.g. `https://crew-chennai.vercel.app`) and add `http://localhost:3000/**` and `https://crew-chennai.vercel.app/**` to **Redirect URLs**.

Phone sign-in is optional and needs a paid SMS provider; see DECISIONS.md.

## 3. Vercel (hosting)

1. Go to <https://vercel.com>, sign up **with GitHub**, click **Add New → Project**, and import `bharathbk8/crew-chennai`.
2. Under **Environment Variables**, add the two Supabase values (and `NEXT_PUBLIC_APP_NAME` if you want a different name).
3. Click **Deploy**. Every push to `main` redeploys automatically.

Without the env variables the site still deploys, in preview mode with sample data.

**Netlify instead?** Import the repo at <https://app.netlify.com>, keep the detected Next.js settings, add the same env variables, deploy.

## 4. After the first deploy

1. Sign in on the live site once with Google.
2. In Supabase → Table editor → `profiles`, set `is_moderator = true` on your row.
3. Replace the sample data with real groups: either via the "Add your group" form (then approve in `groups`), or edit rows directly in the Table editor.

## Updating sample data

Sample data lives in `lib/seed/*.ts`. After editing, run `npm run seed:sql` to regenerate `supabase/seed.sql`.
