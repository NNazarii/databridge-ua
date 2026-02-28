# DataBridge UA — Tasks

> Execute tasks IN ORDER. Each builds on previous ones.
> After every 3-4 tasks, run npm run dev and test in browser.

## Phase 1: Foundation (Tasks 1-4)

### Task 1: Project Config
Update tailwind.config.ts with custom design tokens from plan.md (brand blue #2577eb, accent orange #ff8210, surface slate, fonts: Space Grotesk, DM Sans, JetBrains Mono, animations: fade-in, slide-up, scale-in). Create .env.example as template.

### Task 2: Types, Utilities, Base Files
Create: src/types/index.ts (CompanyData, RiskScore, Report, User, SearchResult, etc.), src/lib/utils.ts (cn, formatCurrency, getRiskColor, formatEdrpou), src/lib/supabase.ts (browser + server client), src/lib/stripe.ts (client + 4 plan definitions), src/lib/schemas/index.ts (Zod: SearchSchema, GenerateReportSchema, CheckoutSchema).

### Task 3: Global Styles + Root Layout
Replace globals.css with: Tailwind directives, Google Fonts import, component classes (btn-primary, btn-secondary, card, input-field, badges, gradient-text, skeleton). Update layout.tsx with metadata, fonts, body classes.

### Task 4: Demo Data + Services
Create src/lib/data-sources/edr.ts with 5 demo companies (full data: founders, financials, court cases, sanctions). Create src/lib/services/risk-scorer.ts (5 weighted factors). Create src/lib/services/report-generator.ts.

## Phase 2: Landing Page (Tasks 5-8)

### Task 5: Navbar
src/components/marketing/navbar.tsx — fixed top, glass-morphism, logo + nav links + CTAs, mobile hamburger menu.

### Task 6: Hero Section
src/components/marketing/hero.tsx — gradient background, headline, search bar (submits to /search?q=...), trust badges, stats grid.

### Task 7: Features + How it Works
src/components/marketing/features.tsx (6 cards) + src/components/marketing/how-it-works.tsx (3 steps with icons).

### Task 8: Pricing Preview + Footer + Assemble Landing Page
src/components/marketing/pricing-preview.tsx (3 plans) + src/components/marketing/footer.tsx. Assemble all in src/app/page.tsx.

## Phase 3: Search & Report Preview (Tasks 9-12)

### Task 9: Search API Routes
POST /api/companies/search + GET /api/companies/[edrpou] with Zod validation.

### Task 10: Company Card Component
src/components/reports/company-card.tsx — name, EDRPOU, status badge, address, selected state.

### Task 11: Report Preview Component
src/components/reports/report-preview.tsx — fetches from API, shows: risk gauge (SVG), language selector, collapsible sections (risk factors, sanctions, founders, financials, court cases), CTA button.

### Task 12: Search Page Assembly
src/app/search/page.tsx — search bar, results list (left), report preview panel (right), quick-search buttons, URL sync with ?q=.

## Phase 4: Pricing & API (Tasks 13-15)

### Task 13: Pricing Page
src/app/pricing/page.tsx — 4 plan cards, FAQ section with 5 questions.

### Task 14: Report Generation API
POST /api/reports/generate — validates, calls generateReport(), returns result.

### Task 15: Checkout & Webhook API
POST /api/checkout (Stripe session) + POST /api/webhooks/stripe (signature verification, event handling).

## Phase 5: Auth & Dashboard (Tasks 16-19)

### Task 16: Auth Pages
src/app/(auth)/login/page.tsx + signup/page.tsx — forms with validation, Google OAuth button.

### Task 17: Auth Middleware
src/middleware.ts — protect /dashboard/*, redirect to /login.

### Task 18: Dashboard Page
src/app/(dashboard)/dashboard/page.tsx — stats, recent reports table, subscription info.

### Task 19: Dashboard Layout
src/app/(dashboard)/layout.tsx — sidebar nav (desktop), bottom nav (mobile).

## Phase 6: Polish & Deploy (Tasks 20-24)

### Task 20: Error Handling & Loading
not-found.tsx, error.tsx, loading.tsx with proper UI.

### Task 21: SEO & Metadata
Comprehensive metadata, sitemap.ts, robots.ts.

### Task 22: Performance Optimization
next/image, Suspense boundaries, minimal client components.

### Task 23: Database Migration
supabase/migrations/001_initial_schema.sql with all tables, indexes, RLS, triggers.

### Task 24: Deploy
Git init, push to GitHub, import to Vercel, add env vars, deploy.

## Summary
24 tasks, ~32 hours, 6 phases. Execute with: "Виконай Task N з .speckit/tasks.md. Дотримуйся constitution.md та plan.md."
