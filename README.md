# NEPAL ASTRO

**Your Birth Chart. Your Cosmic Journey.**

Responsive bilingual homepage built with Next.js 15 App Router, React 19, TypeScript and Tailwind CSS.

## Local development
- Node.js 20.9+
- `npm install`
- Copy `.env.example` to `.env.local` and keep `.env.local` private (it is git-ignored).
- `npm run dev`
- Open `http://localhost:3000`
- `npm run build`

## Supabase connection
The app uses the official Supabase SSR pattern:
- `src/lib/supabase/client.ts` — browser client.
- `src/lib/supabase/server.ts` — server component / route server client.
- `src/lib/supabase/update-session.ts` and `src/middleware.ts` — refresh cookie-based Auth sessions for Next.js 15.
- `src/lib/server/supabase-admin.ts` — server-only privileged helper for payment workflows.

Install dependencies with `npm install`. The project uses `@supabase/ssr` and `@supabase/supabase-js`.

### Environment variables
Copy `.env.example` to `.env.local`. The public URL and publishable key are already filled in for the NEPAL ASTRO project. Add the Supabase secret key only to the server-only `SUPABASE_SECRET_KEY` field. Never use a `NEXT_PUBLIC_` prefix for a secret key, and never commit `.env.local`.

For Vercel, add the same variables in Project Settings → Environment Variables. Do not set production payment keys until merchant approval and end-to-end sandbox testing are complete.

### Database status
The schema migration is committed at `supabase/migrations/202612250001_initial_schema.sql`. It defines profiles and roles, astrologers, birth profiles, services, bookings, payments, reports, consultations, coupons, notifications, audit logs, corporate clients/bookings, horoscope content and Panchang records. RLS is enabled in the migration.

**The migration has not been applied to the hosted database.** First inspect the existing hosted schema and migration history. Do not run `db pull`, `db push`, or apply a migration until the project reference and access are confirmed and the owner approves the exact change.

### Current boundaries
- No fake users, bookings, payments, horoscope content or fabricated astrology calculations are seeded.
- The homepage is not an active astrology calculator.
- Payment confirmation must come from server-side provider verification, never a browser redirect.
- eSewa, Khalti and Fonepay require valid merchant credentials and sandbox verification.
- Keep the Vedic astrology API key and all other provider secrets server-side only.

## Deployment
Deploy a preview first. Production activation and hosted database changes require explicit owner approval.
