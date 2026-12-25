# KR Tech Solutions: API

Next.js 16 JSON API with the Supabase migration and seed content. The pages are in the `kr-tech-frontend` repository.

## Run it without Supabase

Demo mode keeps data in memory and loses it on restart. Never deploy it. Create `.env.local` with:

```
DEMO_MODE=true
DEMO_ADMIN_PASSWORD=choose-a-password
```

Then run `npm install` and `npm run dev`. The API listens on port 3001. Sign in to the admin area as `admin@krtech.demo` or `editor@krtech.demo` with that password.

## Connect Supabase

1. Create a Supabase project. Turn off public sign-ups under Authentication.
2. Apply the migration:

   ```
   npx supabase init
   npx supabase link --project-ref YOUR_PROJECT_REF
   npx supabase db push
   ```

   Or paste `supabase/migrations/20261221000000_init.sql` into the SQL editor.
3. Copy `.env.example` to `.env.local`, set `DEMO_MODE=false` and fill in the Supabase values.
4. Add the starting content with `npm run seed`. It is safe to repeat and never overwrites your edits.
5. Create the first admin: add a user under Authentication > Users, then run this in the SQL editor:

   ```sql
   insert into public.profiles (id, role)
   select id, 'admin' from auth.users where email = 'YOUR_EMAIL';
   ```

   Add later staff the same way, with the role `admin` or `editor`. An account without a profile has no access.

Editors manage content. Admins also see leads, applications and site settings.

## Checks

`npm run lint`, `npm run typecheck`, `npm test` and `npm run build`. The tests include the database access rules, run on an in-process Postgres.

Validation rules live in `src/contracts.ts`. After changing them, run `npm run sync:contracts` in the frontend.

## Deploy

Production requires Supabase and Cloudflare Turnstile. Without Resend, leads are saved but no email is sent. See `.env.example`. Use a host that accepts requests of at least 6 MB, for resumes.

### Cloudflare Workers

The API runs as the Worker `kr-tech-api`, built with the OpenNext adapter (`wrangler.jsonc`, `open-next.config.ts`). Pushes to `main` deploy it from GitHub Actions once the checks pass (`.github/workflows/ci.yml` at the repository root).

One-time setup:

1. Set up Supabase as above, and create a Turnstile widget in the Cloudflare dashboard.
2. Set the Worker's settings as secrets. Each command asks for the value; the first one offers to create the Worker:

   ```
   npx wrangler login
   npx wrangler secret put SUPABASE_URL
   npx wrangler secret put SUPABASE_PUBLISHABLE_KEY
   npx wrangler secret put SUPABASE_SECRET_KEY
   npx wrangler secret put TURNSTILE_SITE_KEY
   npx wrangler secret put TURNSTILE_SECRET_KEY
   npx wrangler secret put SITE_URL
   npx wrangler secret put RESEND_API_KEY
   npx wrangler secret put EMAIL_FROM
   npx wrangler secret put LEADS_TO_EMAIL
   npx wrangler secret put CAREERS_TO_EMAIL
   ```

3. In the Cloudflare dashboard, create an API token from the "Edit Cloudflare Workers" template. In GitHub, under Settings > Secrets and variables > Actions, add it as `CLOUDFLARE_API_TOKEN`, with your account ID as `CLOUDFLARE_ACCOUNT_ID`.
4. Push to `main`, or run the CI workflow by hand on `main`. Check `GET /api/v1/site` on the `workers.dev` address the deploy step prints.

Never run demo mode on Cloudflare: `wrangler.jsonc` pins `DEMO_MODE=false`. OpenNext compiles `.env`, `.env.local` and `.env.production*` into the Worker, so `npm run deploy` refuses to run while one exists. Deploy from CI, or move them aside first.

Building on Windows needs Developer Mode or WSL, because the build creates symlinks. `npm run preview` runs the Worker locally, with settings from `.dev.vars` (`NEXTJS_ENV=development` plus the variables).
