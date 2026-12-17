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
- Submit Pending transactions and private payment proofs to Supabase, view transaction history, and retry rejected payments.
- Review payments and manage users, subscriptions, transactions, and financial reports in the protected Admin dashboard.

Authentication and session persistence use Supabase Auth. User profile details are read from the Supabase `profiles` table. Documents and display preferences remain local in this browser using IndexedDB/localStorage. This MVP does not provide cloud storage, AI processing, or PDF/DOCX text extraction. TXT content is searchable; PDF and DOCX files can be organized by filename and downloaded.

## Account and checkout

Visitors can view the landing page and plans without logging in. Selecting Free leads to Supabase account registration/login and then the User Dashboard. Selecting Premium preserves the choice through account creation/login and opens checkout. Confirming creates a Pending Supabase transaction; uploading proof stores it in the private `payment-proofs` bucket but does not change its status. Only the protected Admin verification RPC can approve a payment and activate Premium. If email confirmation is enabled in Supabase, new users must confirm their email before they can sign in.

The QRIS payment page displays `public/images/qris-documind.jpeg`. The original `qri-documind.jpeg` file is kept unchanged; the requested filename is a byte-identical copy referenced at `/images/qris-documind.jpeg`.

## Supabase setup

Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in the local `.env` and in the DocuMind Vercel project's Environment Variables for Production (and Preview/Development if used). Use the Supabase project HTTPS URL and its publishable `sb_publishable_...` key (or legacy anon key). Never use a `service_role`/secret key in frontend code or any `VITE_*` variable. The client trims both values, rejects missing values, invalid/non-HTTPS URLs, and secret keys, and shows a configuration error in the app.

Review and manually run `supabase/schema.sql` in the Supabase SQL Editor; it creates or updates the plans, profiles, transactions, RLS policies, private proof bucket, secure verification RPC, Admin user-list RPC, and subscription-expiry function. Then run `supabase/admin_access.sql` to re-apply the profile/payment access policies. The application does not run SQL automatically.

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
git commit -m "Harden DocuMind admin login"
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

The Admin dashboard is available only to an authenticated user whose database profile has the protected `admin` role. Supabase RLS and RPC checks enforce authorization independently of the frontend. Payment review is manual: Admins must compare proof images with the merchant's QRIS records before approving. Payment processing, automatic payment-provider reconciliation, email notifications, and centralized cloud document storage are not provided.
