# E-CONNECT 2027

A Next.js App Router event platform with public pages, committee dashboard, Supabase data and authentication, Paystack verification, and Resend notifications.

## Setup

1. Install Node.js 22 and run `npm ci`.
2. Copy `.env.example` to `.env.local`. Create a Supabase project and run `supabase/migrations/001_initial.sql` in its SQL editor. Set the project URL, anon key and service role key. Keep the service role key on the server.
3. In Supabase Authentication, create an authorised user. Insert their UUID into `public.administrators`: `insert into public.administrators (id, role) values ('USER_UUID', 'admin');`. Public signups do not grant dashboard access.
4. Configure a verified sender domain in Resend, set `RESEND_API_KEY` and `EMAIL_FROM`. Configure the Paystack secret key and a long random rate limit salt.
5. Run `npm run dev` and open http://localhost:3000. The public RSVP links to the committee’s existing form. The dashboard is at /admin.

## Registration and payments

Registration starts closed. In the dashboard settings editor, enter committee approved fees as integer minor units (for example, 100 means one major currency unit), choose supported currencies and enable registration only after approval. Categories are Physical, Virtual, Guest and Sponsorship. Physical and Virtual fees control the public registration checkout; guest fees must use the same currency. For an approved sponsorship contribution, configure the Sponsorship fee, approve the enquiry, then send its payment link from the dashboard. A unique database index prevents duplicate contribution records.

Paystack initialisation is server side. Set the webhook URL to `https://YOUR_DOMAIN/api/webhook` and use the same secret key for signature validation. The callback and signed webhook independently verify the transaction with Paystack, check the stored amount and currency, and use a database lock to prevent duplicate confirmation. Successful verification sends a receipt. Use Paystack test credentials in staging. Failed initialisation or abandoned payments remain pending for committee reconciliation; do not treat a pending registration as confirmed.

## Deployment

Import the repository into Vercel, set all environment variables for the appropriate environment, set `NEXT_PUBLIC_SITE_URL` to the public HTTPS origin, and deploy. Run migrations against the production Supabase project first. Configure Supabase authentication redirect URLs and the Paystack webhook for the production domain. Use a private storage bucket as created by the migration. Verify sender authentication and check the email notification table for pending or failed deliveries.

## Operations

The dashboard requires a Supabase user listed in administrators. Both roles currently have committee management access. Server routes validate input, enforce database backed rate limits, and protect service credentials. Showcase uploads are limited to 4 MB and checked by file signature. The dashboard exports displayed records to CSV; the current data view is capped at 1,000 rows per table. Use database exports for larger events. Review pending email notifications and payment records regularly. Configure backups, monitoring, retention and an email retry worker before high volume production use.

## Images

City and gathering photographs are sourced from Unsplash. Replace with approved venue photographs when supplied. No official Rotary emblem is reproduced.
