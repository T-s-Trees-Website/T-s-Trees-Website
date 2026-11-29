# T's Trees website

The React and TypeScript frontend recreates the T's Trees public site and connects its free-quote form to the existing Supabase workflow. The owner dashboard is available at `/#owner`.

## Run locally

```bash
npm install
npm run dev
```

Build with `npm run build` and preview the production build with `npm run preview`. Configure static hosting to serve `index.html` for application paths such as `/gallery` and `/services/treeremoval`.

## Quote workflow

- Validates a name, service type, work description, and at least one contact method.
- Saves a request in browser local storage and shows its unique reference number.
- Provides an owner demo with a searchable request list, request details, and follow-up status.
- Includes sample records so the dashboard can be explored before a form submission.

## Prototype boundary

With `VITE_SUPABASE_ENABLED=false` or without the project URL and publishable key, records stay in the current browser and the owner view is an openly labeled demo. Do not use that mode to collect real customer requests.

## Connect the Supabase backend

1. Create a Supabase project. Apply `supabase/migrations/20261118_create_quote_requests.sql` in its SQL editor or with the Supabase CLI.
2. Create Thomas's email/password user in Supabase Auth. Copy that user's UUID, then run this in the SQL editor with the actual UUID:

   ```sql
   insert into public.owner_accounts (user_id) values ('OWNER_AUTH_USER_UUID');
   ```

   The account must be in `owner_accounts`; an ordinary signed-in user cannot read requests. Do not enable public sign-ups for the owner account.
3. Set `ALLOWED_ORIGINS` to the deployed site origin (and a comma-separated localhost origin for development). Set `DASHBOARD_URL` to the site URL ending in `/#owner`.
4. Set these Supabase Edge Function secrets in the Supabase dashboard or via `supabase secrets set`: `RESEND_API_KEY`, `ALERT_EMAIL_FROM`, `OWNER_EMAIL`, `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM_NUMBER`, `OWNER_PHONE`. The sender email must be authorized in Resend; Twilio phone numbers use E.164 format. The function uses Supabase's injected project URL and secret key. Never put provider secrets in `VITE_` variables or commit them.
5. The live function is named `smooth-responder` in Supabase. Its source is under `supabase/functions/smooth-responder`; future CLI updates can use `supabase functions deploy smooth-responder --project-ref YOUR_PROJECT_REF`. The included `supabase/config.toml` disables the platform JWT check for this public submission endpoint. It performs its own validation and uses the server-side secret to insert records.
6. The deployed Site has the public project URL and publishable key in `.env.production` and enables live mode after the migration and function are deployed. For a local copy, use `.env.local` with the same variables. These values are public client configuration; the secret key stays only inside Supabase.

The submission function returns a reference only after the database insert succeeds. It sends Thomas an email and a text containing the reference and dashboard link, without customer details. Notification errors are logged separately so a saved customer request still gets a receipt. The owner dashboard uses Supabase Auth and row level security to read requests and update status.

The public submission endpoint should receive abuse protection before the site is opened broadly. The current Site is private, and the function has validation and a hidden spam field but no production rate limiter.
