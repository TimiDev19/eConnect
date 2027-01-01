# E-CONNECT 2027

A Next.js App Router event platform with public pages, committee dashboard, Supabase data and authentication, Stripe Checkout and verification, and Resend notifications.

## Setup

1. Install Node.js 22 and run `npm ci`.
2. Copy `.env.example` to `.env.local`. Create a Supabase project and run the SQL files in `supabase/migrations` in filename order in its SQL editor. Existing installations only need migrations they have not already applied. Set the project URL, anon key and service role key. Keep the service role key on the server.
3. In Supabase Authentication, create an authorised user. Insert their UUID into `public.administrators`: `insert into public.administrators (id, role) values ('USER_UUID', 'admin');`. Public signups do not grant dashboard access.
4. Configure a verified sender domain in Resend, set `RESEND_API_KEY` and `EMAIL_FROM`. Set `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` and a long random rate limit salt.
5. Run `npm run dev` and open http://localhost:3000. The dashboard is at /admin.

## Registration and payments

Registration starts closed until the committee enables it in the dashboard. The ticket rates are Early Bird through 31 January 2027 at USD 50, Standard Admission from 1 February through 31 May at USD 60, and Final Release from 1 through 27 June at USD 70. Dates use Europe/Madrid. Each ticket purchase collects the attendee’s first and last names, club, district, country, email address and phone number. Attendance type is not collected for new purchases. The server calculates the price at checkout and rejects an outdated tier if the date has changed.

The dashboard settings editor can update `registration.ticketTiers` using integer minor units and a single supported currency. Sponsorship prices are configured in `sponsorship.packages` using minor units. The defaults are Gold USD 50, Silver USD 30 and Bronze USD 20. Sponsors pay through Stripe Checkout after choosing a category. Anonymous sponsors provide an email privately for payment and receipts. Paid sponsors appear publicly only after committee approval, with anonymous entries shown as Anonymous sponsor. A unique database index prevents duplicate contribution records. Your Stripe account must support the configured currency.

Stripe Checkout sessions are created on the server. In Stripe, add a webhook endpoint at `https://YOUR_DOMAIN/api/webhook` and subscribe to `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed` and `checkout.session.expired`. Set `STRIPE_WEBHOOK_SECRET` to that endpoint’s signing secret. The callback and signed webhook retrieve the session from Stripe, verify the stored reference, amount and currency, and use a database lock to prevent duplicate confirmation. Only paid sessions are confirmed. Successful verification sends a receipt. An interrupted checkout can be resumed from the confirmation page while the session is open.

Use Stripe test keys and a separate test webhook in staging. For local forwarding, use the Stripe CLI with `stripe listen --forward-to localhost:3000/api/webhook` and set the signing secret it provides. Existing Paystack payments remain in the database for historical reconciliation. Pending Paystack payments cannot be verified by Stripe and should be reconciled separately. Failed initialization or expired sessions may require committee reconciliation.

## Deployment

Import the repository into Vercel, set all environment variables for the appropriate environment, set `NEXT_PUBLIC_SITE_URL` to the public HTTPS origin, and deploy. Run migrations against the production Supabase project first. Configure Supabase authentication redirect URLs and the Stripe webhook for the production domain. Use a private storage bucket as created by the migration. Verify sender authentication and check the email notification table for pending or failed deliveries.

## Operations

The dashboard requires a Supabase user listed in administrators. Both roles currently have committee management access. Server routes validate input, enforce database backed rate limits, and protect service credentials. Showcase uploads are limited to 4 MB and checked by file signature. The dashboard exports displayed records to CSV; the current data view is capped at 1,000 rows per table. Use database exports for larger events. Review pending email notifications and payment records regularly. Configure backups, monitoring, retention and an email retry worker before high volume production use.

## Images

City and gathering photographs are sourced from Unsplash. Replace with approved venue photographs when supplied. No official Rotary emblem is reproduced.
