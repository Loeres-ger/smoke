# Smoke

React + Vite app with a [Supabase](https://supabase.com) backend (free plan is enough).

## One-time setup

1. Create a free account at supabase.com and a new project (pick a region in the EU).
2. Install the dependencies:

   ```bash
   npm install
   ```

3. Log the Supabase CLI in and link this folder to your project
   (the project ref is in the dashboard URL: `supabase.com/dashboard/project/<ref>`):

   ```bash
   npx supabase login
   npx supabase link --project-ref <ref>
   ```

4. Create the database tables and policies, then deploy the Edge Functions:

   ```bash
   npx supabase db push
   npx supabase functions deploy
   ```

5. Copy `.env.example` to `.env.local` and fill in the project URL and the
   anon/publishable key from **Project Settings → API**.

6. In **Authentication → URL Configuration**, set the Site URL to where you open
   the app (e.g. `http://localhost:5173`) and add it to the redirect URLs, so
   password-reset links lead back to the app.

The first account that registers becomes **admin** automatically.

### Email confirmation

Supabase confirms new accounts by email. The built-in mail service only
sends a few mails per hour, and only to members of your Supabase team. For testing,
switch **Authentication → Sign In / Providers → Email → Confirm email** off.
New accounts are then signed in right away. For real users, add your own SMTP
provider under **Authentication → Emails**. To get a 6-digit code instead of a link,
put `{{ .Token }}` into the "Confirm signup" email template.

## Run locally

```bash
npm run dev
```

Opens on `http://localhost:5173`. Other devices in the same Wi-Fi can use the
network address Vite prints. Note that phones only allow location access over HTTPS.

## Database changes

Add a new file in `supabase/migrations/` (e.g. `npx supabase migration new add_xyz`),
then run `npx supabase db push`. After changing a function, deploy it with
`npx supabase functions deploy <name>`.

## Website (GitHub Pages)

Every push to `main` builds the app and publishes it at
https://loeres-ger.github.io/smoke/ (`.github/workflows/pages.yml`). The build
reads `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` from the repository
variables (Settings → Secrets and variables → Actions → Variables) and serves
the app below `/smoke/`.

`.github/workflows/keepalive.yml` reads one row from Supabase every day, so the
free project is not paused after 7 days without traffic.
