# DocuMind

DocuMind is a local-first document organizer built with React and Vite. Visitors can explore the product and plans before signing in or registering with Supabase Authentication.

## Run locally

```sh
npm install
npm run dev
```

Create a production build with `npm run build`; check the code with `npm run lint`.

## Features

- Upload PDF, DOCX, and TXT files; drag and drop files into the app.
- Save files and metadata in this browser's IndexedDB.
- Search filenames, categories, and extracted plain text from TXT files.
- Automatically suggest categories using filename and TXT keyword matching.
- Browse categories, inspect document details, download files, and delete them.
- Save the display name and compact-list preference in localStorage.
- Browse a public landing page and four storage plans before creating or logging into a Supabase account.
- Browse Free, Premium Starter, Premium Plus, and Premium Pro storage plans.
- Submit Lynk.id payment confirmations (buyer email and transaction reference) to Supabase, optionally upload private proof, view transaction history, and retry rejected payments.
- Review payments and manage users, subscriptions, transactions, and financial reports in the protected Admin dashboard.

Authentication and session persistence use Supabase Auth. User profile details are read from the Supabase `profiles` table. Documents and display preferences remain local in this browser using IndexedDB/localStorage. This MVP does not provide cloud storage, AI processing, or PDF/DOCX text extraction. TXT content is searchable; PDF and DOCX files can be organized by filename and downloaded.

## Account and checkout

Visitors can view the landing page and plans without logging in. Selecting Free leads to Supabase account registration/login and then the User Dashboard. Selecting Premium preserves the choice through account creation/login and opens checkout. Each paid plan uses its own Lynk.id product URL. The user opens the hosted QRIS checkout in a new tab, then submits the buyer email and Lynk.id transaction reference; this creates a `pending` Supabase transaction. An optional image proof is stored in the private `payment-proofs` bucket. Only the protected Admin verification RPC can approve a payment and activate Premium. Admins must verify the reference in Lynk.id manually: this frontend integration does not receive webhooks or verify Lynk.id payments automatically. If email confirmation is enabled in Supabase, new users must confirm their email before they can sign in.

## Supabase setup

Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in the local `.env` and in the DocuMind Vercel project's Environment Variables for Production (and Preview/Development if used). Use the Supabase project HTTPS URL and its publishable `sb_publishable_...` key (or legacy anon key). Never use a `service_role`/secret key in frontend code or any `VITE_*` variable. The client trims both values, rejects missing values, invalid/non-HTTPS URLs, and secret keys, and shows a configuration error in the app.

These Lynk.id URLs are the defaults. Set the environment variables in Vercel/local to override them; the app automatically appends `/checkout` when it is missing:

```text
VITE_LYNK_STARTER_URL=https://lynk.id/salsabilaivo1/v7xeq29mo39z/checkout
VITE_LYNK_PLUS_URL=https://lynk.id/salsabilaivo1/51e9lwwpdj94/checkout
VITE_LYNK_PRO_URL=https://lynk.id/salsabilaivo1/olxq1gw41180/checkout
```

See `.env.example` for the variable names. Redeploy after changing them.

Review and manually run `supabase/schema.sql` in the Supabase SQL Editor; it creates or updates the plans, profiles, transactions, RLS policies, private proof bucket, secure verification RPC, Admin user-list RPC, and subscription-expiry function. Then run `supabase/admin_access.sql` to re-apply the profile/payment access policies. The application does not run SQL automatically.

After updating an existing deployment, re-run both scripts so customers can create a Pending order before entering payment details and then update only that order's payment confirmation fields.

Create the intended Admin account in Supabase Authentication first. Then replace `admin@example.com` in `supabase/admin_setup.sql` with that exact account email and run the script in the SQL Editor. The signup trigger always assigns the `user` role; do not make a user an Admin through browser registration. The Admin login is available at `/admin`; customer authentication at `/` remains separate. Forgot-password links redirect to `/reset-password`; the auth listener also recognizes recovery callbacks arriving at `/` with a PKCE `code` query parameter.

In Supabase Authentication → URL Configuration, set Site URL to the production Admin site's origin (for example `https://admin.example.com`). Add these Redirect URLs, replacing the host with the real domain:

```text
https://admin.example.com/admin/reset-password
https://admin.example.com/reset-password
http://localhost:5173/admin/reset-password
http://localhost:5173/reset-password
```

Add the exact Vercel preview URL(s) as Redirect URLs too if password recovery is tested on previews. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in Vercel, save the settings, and redeploy; changing an environment variable does not update an existing deployment.

After local changes are ready, deploy from the repository root:

```sh
git add documind
git commit -m "Integrate Lynk.id plan checkout"
git push
```

Ensure the Vercel project's Root Directory is `documind` so its Vite app and `documind/vercel.json` are deployed.

For automatic subscription expiry, enable the Supabase `pg_cron` extension and schedule `public.documind_expire_subscriptions()` to run periodically. For example, after enabling the extension, run:

```sql
select cron.schedule(
  'documind-expire-subscriptions',
  '* * * * *',
  $$select public.documind_expire_subscriptions();$$
);
```

The function returns expired accounts to the Free 5 GB quota and does not delete user files. Users cannot upload additional files beyond their currently reported plan quota. Documents themselves remain in browser IndexedDB, so the Admin dashboard does not display or manage document contents.

The Admin dashboard is available only to an authenticated user whose database profile has the protected `admin` role. Supabase RLS and RPC checks enforce authorization independently of the frontend. Payment review is manual: Admins must compare the submitted Lynk.id email/reference with the Lynk.id dashboard before approving. Payment webhooks, automatic payment-provider reconciliation, email notifications, and centralized cloud document storage are not provided.
