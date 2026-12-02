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

Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in the local environment. Review and manually run `supabase/schema.sql` in the Supabase SQL Editor; it creates or updates the plans, profiles, transactions, RLS policies, private proof bucket, secure verification RPC, Admin user-list RPC, and subscription-expiry function. The application does not run SQL automatically.

Create `admin@documind.com` as a user in Supabase Authentication (set a password in Supabase; it is never stored in frontend code). After the auth user and its profile exist, manually run `supabase/admin_setup.sql` in the SQL Editor. The signup trigger always assigns the `user` role, and browser registration cannot set or change roles.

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
