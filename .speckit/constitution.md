# DataBridge UA — Constitution

> This document defines the immutable principles for the DataBridge UA project.
> AI assistants and developers MUST follow these principles at all times.

## 1. Project Identity
- **Name:** DataBridge UA
- **Purpose:** B2B SaaS platform that generates automated compliance verification reports about Ukrainian companies for European businesses
- **Target Users:** EU compliance officers, procurement managers, legal firms, banks
- **Core Value:** Bridge the gap between Ukrainian open data and European compliance standards

## 2. Code Quality Principles

### 2.1 TypeScript Strict Mode
- All code MUST be written in TypeScript with strict mode enabled
- No `any` types unless absolutely unavoidable
- All function parameters and return types MUST be explicitly typed
- Use Zod schemas for ALL external data validation

### 2.2 File Organization
- One component per file
- Maximum file length: 300 lines
- Use barrel exports only at module boundaries

### 2.3 Naming Conventions
- Components: PascalCase (CompanyCard.tsx)
- Utilities/hooks: camelCase (useCompanySearch.ts)
- Constants: UPPER_SNAKE_CASE
- API routes: kebab-case paths
- Database tables: snake_case
- Environment variables: UPPER_SNAKE_CASE

### 2.4 Error Handling
- NEVER swallow errors silently
- API routes MUST return: { success: boolean, data?: T, error?: string }
- Use Zod .safeParse() for input validation

## 3. Architecture Principles

### 3.1 Monolithic Full-Stack
- Single Next.js application (App Router) — frontend AND backend
- API Routes handle all backend logic
- Server Components by default; Client Components only when interactivity needed

### 3.2 Data Flow
User Input → Zod Validation → API Route → Data Source → Service Layer → Response

### 3.3 Authentication
- Supabase Auth (email/password + Google OAuth)
- Middleware protects /dashboard/* routes
- Guest users CAN search and preview but CANNOT generate full reports

## 4. UI/UX Principles
- Tailwind CSS for ALL styling
- Mobile-first responsive design
- Loading states: skeleton screens, NOT spinners
- All interactive elements keyboard accessible

## 5. Security Principles
- ALL secrets in .env.local, NEVER hardcoded
- NEXT_PUBLIC_ prefix ONLY for truly public values
- Stripe webhooks verified with signature
- SQL injection prevented by Supabase parameterized queries

## 6. Testing Principles
- All API routes: at least one happy-path and one error-path test
- All Zod schemas: validation tests
- Risk scoring: unit tests with known inputs/outputs

## 7. Deployment
- Vercel for hosting
- Supabase for database + auth + storage
- Main branch = production

## 8. Business Rules (Immutable)
- Single report: €29
- Starter plan: €199/month, 10 reports
- Professional plan: €499/month, 50 reports
- Enterprise plan: €999/month, unlimited reports
- Reports in English, Polish, or German
- Risk score: 0 (lowest risk) to 100 (highest risk)
- EDRPOU code format: 8-10 digits
- Sanctions lists: OFAC SDN, EU Consolidated, UK Sanctions, UA NAZK
