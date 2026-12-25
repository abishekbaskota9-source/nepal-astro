# NEPAL ASTRO

**Your Birth Chart. Your Cosmic Journey.**

Phase 1 foundation: responsive bilingual marketing homepage built with Next.js App Router, TypeScript and Tailwind CSS.

## Local development
- Node.js 20.9+
- `npm install`
- `npm run dev`
- Open `http://localhost:3000`
- `npm run build`

No external API credentials are needed for Phase 1. The homepage does not perform astrology calculations, authentication, bookings or payments.

## Phase 1 scope
- Premium navy, gold and white visual system
- English/Nepali homepage language switch
- Service overview, process, corporate section, disclaimer and contact
- Responsive layout and SEO metadata, sitemap and robots
- No fabricated testimonials, ratings, API calculations or payment integrations

## Planned architecture
1. Project setup and homepage
2. Supabase PostgreSQL, Auth, Storage and RLS
3. Server-side Vedic astrology API adapter
4. Verified Kundali and horoscope features
5. Bilingual AI assistant with safety boundaries
6. Booking and astrologer portal
7. eSewa/Khalti sandbox payment adapters
8. Admin RBAC and audit trail
9. Corporate CRM and invoicing
10. Security, accessibility, performance and deployment validation

## Later-phase credentials
Keep secrets only in deployment environment variables; never commit them.
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` (server only)
- `VEDIC_ASTROLOGY_API_KEY` (server only; provider to be selected and validated)
- Email provider API key and verified sender domain
- eSewa merchant sandbox credentials and signing configuration
- Khalti sandbox secret key and callback configuration
- Fonepay merchant API credentials only after merchant approval
- Optional server-side AI provider API key
- `NEXT_PUBLIC_SITE_URL` (set to actual domain)

## Security and delivery
- Provision admin accounts server-side; no public admin registration.
- Test RLS with customer, astrologer and admin roles.
- Verify payments server-side and process idempotently.
- Astrology outputs must come from a verified provider or be clearly unavailable.
- Configure backups, monitoring, error reporting and DNS before production.

## Deployment
Import this repository into Vercel, configure environment variables as later phases require, and deploy a preview first. Production activation requires explicit owner approval and successful test evidence.

## Current status
Phase 1 source scaffold committed. A live build, preview deployment, custom domain, API integration and production readiness have not yet been verified.


## Database foundation (Phase 2 — schema prepared)

The first Supabase migration is at `supabase/migrations/202612250001_initial_schema.sql`.
It defines profiles and role-based access, astrologers, birth profiles, services, bookings, payments, astrology reports, consultations, coupons/redemptions, notifications, audit logs, corporate clients/bookings, horoscope content and Panchang records. It enables Row-Level Security and creates a least-privilege customer profile when a Supabase Auth user registers.

### Apply to the actual Supabase project

1. Create/open the NEPAL ASTRO Supabase project.
2. Copy `.env.example` to `.env.local` and set the public project URL and anon key.
3. Install the Supabase CLI, then authenticate and link the project:
   `npx supabase login`
   `npx supabase link --project-ref YOUR_PROJECT_REF`
4. Review the migration, then apply:
   `npx supabase db push`
5. Confirm the migration in Supabase SQL Editor and test RLS with customer, astrologer and admin test accounts.

Do not paste service-role keys into GitHub or browser code. Keep them only in Vercel server-side environment variables. Create the first admin role manually from a trusted SQL Editor session after the owner account exists; never expose public admin registration.

### Important boundaries

- Schema is committed, but is not yet applied to a live database because no NEPAL ASTRO Supabase project credentials/project reference have been supplied.
- No fake users, payments, bookings, horoscope readings or calculated Kundali data are seeded.
- Payment rows and astrology report results must be written by trusted server-side verified workflows; the browser cannot mark a payment successful.
- eSewa/Khalti/Fonepay credentials and Vedic astrology provider credentials are still required before those integrations can be activated.


## Backend payment API (Khalti — sandbox-first)

- `POST /api/payments/khalti/initiate` requires a Supabase access token and an existing pending booking owned by that user. The server reads the payable amount from the database; the browser cannot set the amount.
- `GET /api/payments/khalti/callback` performs Khalti's server-side lookup and checks the pidx and exact amount before an atomic database function marks the payment successful and confirms the booking.
- `/payment/result` displays the verification result. A browser redirect alone is never treated as proof of payment.
- Required server environment: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `NEXT_PUBLIC_SITE_URL`, `KHALTI_SECRET_KEY`, `KHALTI_ENV=sandbox`.
- Apply the updated Supabase migration before testing. Use Khalti sandbox merchant keys from https://develop-admin.khalti.com; do not use live keys until merchant KYC and test transactions are approved.
- This API does not create bookings, authenticate customers in the UI, or enable live payments by itself. Those phases and real merchant credentials remain prerequisites.
