# DataBridge UA — Specification

> WHAT the application does. Features, pages, user flows, business logic.

## 1. User Roles
- **Guest:** Can view landing/pricing, search companies, see preview. CANNOT generate full reports.
- **Registered User (free):** Can purchase single reports (€29), view history in dashboard.
- **Subscriber (Starter/Pro/Enterprise):** Monthly report quota, dashboard, monitoring, API access (Pro+).

## 2. Pages

### 2.1 Landing Page (/)
Sections: Navbar (logo + nav + CTAs) → Hero (headline "Verify any Ukrainian company in 30 seconds", search bar, trust badges, stats) → Features (6 cards) → How it Works (3 steps: Search → Analyze → Download) → Pricing Preview (3 plans) → Footer

### 2.2 Search Page (/search)
Search bar (auto-detects name vs EDRPOU). Quick-search example buttons. Results as company cards (left). Clicking card opens Report Preview panel (right) with: company header, Risk Score gauge (SVG 0-100), language selector (EN/PL/DE), sanctions screening, founders, financials table, court cases, "Get Full Report — €29" button.

### 2.3 Pricing Page (/pricing)
4 plans side by side (Single €29, Starter €199, Professional €499 highlighted, Enterprise €999). Feature lists. FAQ section (5 questions).

### 2.4 Dashboard (/dashboard) — protected
Welcome header, stats cards (reports generated/remaining, plan), "New Report" button, recent reports table, subscription info.

### 2.5 Auth Pages (/login, /signup)
Login: email + password, Google OAuth. Signup: name, email, password, company.

## 3. API Endpoints
- POST /api/companies/search — { query, type: "name"|"edrpou" } → SearchResult[]
- GET /api/companies/[edrpou] — CompanyData + RiskScore
- POST /api/reports/generate — { edrpou, language } → Report with PDF
- POST /api/checkout — { planId } → Stripe checkout URL
- POST /api/webhooks/stripe — handle payment events

## 4. Data Model

### CompanyData
edrpou, name, nameEn, status, registrationDate, address, activities[], authorizedCapital, founders[], beneficialOwners[], financials (3-year), courtCases[], sanctions[], procurements[]

### RiskScore
overall: 0-100, level: low/medium/high/critical
Factors (weighted): Company Status (25%), Sanctions (30%), Financial Health (20%), Legal Proceedings (15%), Ownership Transparency (10%)

### Database Tables (Supabase)
profiles, companies (cache), reports, subscriptions, monitoring, api_keys

## 5. Demo Data (MVP)
5 hardcoded Ukrainian companies in src/lib/data-sources/edr.ts:
- 00032112 Укрнафта (Oil & Gas, Low risk)
- 32945678 Нова Пошта (Logistics, Low risk)
- 21560766 ДТЕК Енерго (Energy, Medium risk — partial EU sanction match on UBO)
- 14360570 Ощадбанк (Banking, Low risk)
- 41462280 Розетка (E-commerce, Low risk)

## 6. Email Notifications
- Report Delivered: company name, risk score, PDF download link
- Payment Confirmation: plan, amount, next billing date
- Monitoring Alert (Pro+): what changed, link to new report
