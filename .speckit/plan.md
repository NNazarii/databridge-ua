# DataBridge UA — Technical Plan

> HOW to build the application. Tech stack, architecture, file structure.

## 1. Technology Stack
- Framework: Next.js 15 (App Router) + TypeScript
- Styling: Tailwind CSS 3.4 + custom design tokens
- Database: Supabase (PostgreSQL + Row Level Security + Auth)
- Payments: Stripe (Checkout + Billing Portal + Webhooks)
- AI: Anthropic Claude API (analysis + translation)
- Email: Resend + React Email templates
- Validation: Zod
- Icons: Lucide React
- Hosting: Vercel

## 2. Project Structure
databridge-ua/
├── .speckit/                    # Spec Kit files
├── src/
│   ├── app/                     # Next.js pages
│   │   ├── layout.tsx           # Root layout
│   │   ├── globals.css          # Global styles
│   │   ├── page.tsx             # Landing page (/)
│   │   ├── search/page.tsx      # Search (/search)
│   │   ├── pricing/page.tsx     # Pricing (/pricing)
│   │   ├── (auth)/login/page.tsx
│   │   ├── (auth)/signup/page.tsx
│   │   ├── (dashboard)/dashboard/page.tsx
│   │   └── api/
│   │       ├── companies/search/route.ts
│   │       ├── companies/[edrpou]/route.ts
│   │       ├── reports/generate/route.ts
│   │       ├── checkout/route.ts
│   │       └── webhooks/stripe/route.ts
│   ├── components/
│   │   ├── marketing/           # navbar, hero, features, how-it-works, pricing-preview, footer
│   │   ├── reports/             # company-card, report-preview
│   │   └── dashboard/
│   ├── lib/
│   │   ├── utils.ts             # cn(), formatCurrency(), getRiskColor()
│   │   ├── supabase.ts          # Supabase client
│   │   ├── stripe.ts            # Stripe client + plans config
│   │   ├── schemas/index.ts     # Zod schemas
│   │   ├── data-sources/edr.ts  # Ukrainian company data (demo + API)
│   │   └── services/
│   │       ├── risk-scorer.ts   # Risk score algorithm
│   │       └── report-generator.ts
│   └── types/index.ts           # TypeScript types
├── supabase/migrations/001_initial_schema.sql
├── .env.local
└── package.json

## 3. Design Tokens (Tailwind)
Colors: brand (blue #2577eb), accent (orange #ff8210), surface (slate)
Fonts: display (Space Grotesk), body (DM Sans), mono (JetBrains Mono)
Border radius: cards rounded-2xl, buttons rounded-xl
Component classes: btn-primary, btn-secondary, card, card-elevated, input-field, badge-success/warning/danger

## 4. Database Schema
- profiles: id(UUID), email, full_name, company, plan, reports_remaining, stripe_customer_id
- companies: id, edrpou(unique), name, name_en, status, data_json(JSONB), last_updated
- reports: id, user_id, guest_email, company_edrpou, company_name, language, risk_score, pdf_url, status
- subscriptions: id, user_id, stripe_subscription_id, plan, status, current_period_end
- monitoring: id, user_id, company_edrpou, alert_types[], active
- api_keys: id, user_id, key_hash, rate_limit, requests_today
RLS: users see only own data. Companies publicly readable.

## 5. Integration Patterns
Stripe: Client → POST /api/checkout → stripe.checkout.sessions.create() → redirect. Webhook verifies signature → processes event.
Report: Fetch data → Calculate risk → Claude API translation → Generate PDF → Store in Supabase → Send email via Resend.
Auth: Supabase Auth → JWT → Middleware protects /dashboard/*.

## 6. Environment Variables
NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY, STRIPE_SECRET_KEY, NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY, STRIPE_WEBHOOK_SECRET, STRIPE_PRICE_* (4 plans), ANTHROPIC_API_KEY, RESEND_API_KEY, EMAIL_FROM, NEXT_PUBLIC_APP_URL, NEXT_PUBLIC_APP_NAME

## 7. Performance Targets
FCP < 1.5s, LCP < 2.5s, TTI < 3.0s, Report generation < 30s, Search < 1s, JS bundle < 200KB
