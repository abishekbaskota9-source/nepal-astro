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
