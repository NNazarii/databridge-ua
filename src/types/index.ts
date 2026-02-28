// ============================================================
// Company Data Types
// ============================================================

export interface Founder {
  name: string;
  share: number; // percentage 0-100
  type: 'individual' | 'entity';
  country?: string;
  edrpou?: string; // if entity
}

export interface BeneficialOwner {
  name: string;
  country: string;
  ownershipPercent: number;
  isPep: boolean; // Politically Exposed Person
}

export interface FinancialYear {
  year: number;
  revenue: number;    // UAH
  profit: number;     // UAH (negative = loss)
  assets: number;     // UAH
  employees?: number;
}

export interface CourtCase {
  id: string;
  date: string; // ISO date
  type: 'plaintiff' | 'defendant';
  amount?: number; // UAH
  status: 'open' | 'closed' | 'appeal';
  description: string;
}

export interface SanctionHit {
  list: 'OFAC_SDN' | 'EU_CONSOLIDATED' | 'UK_SANCTIONS' | 'UA_NAZK';
  entity: string;
  matchType: 'direct' | 'ubo' | 'indirect';
  matchScore: number; // 0-100
  addedDate?: string; // ISO date
}

export interface Procurement {
  id: string;
  amount: number; // UAH
  description: string;
  date: string; // ISO date
  customer: string;
  status: 'completed' | 'ongoing' | 'cancelled';
}

export interface CompanyData {
  edrpou: string;
  name: string;
  nameEn: string;
  status: 'active' | 'inactive' | 'bankrupt' | 'liquidating';
  registrationDate: string; // ISO date
  address: string;
  activities: string[];         // KVED codes / descriptions
  authorizedCapital: number;    // UAH
  founders: Founder[];
  beneficialOwners: BeneficialOwner[];
  financials: FinancialYear[];  // last 3 years, newest first
  courtCases: CourtCase[];
  sanctions: SanctionHit[];
  procurements: Procurement[];
}

// ============================================================
// Risk Score Types
// ============================================================

export type RiskLevel = 'low' | 'medium' | 'high' | 'critical';

export interface RiskFactor {
  name: string;
  weight: number;  // percentage weight in total score (all factors sum to 100)
  score: number;   // 0-100 (higher = more risk)
  details: string;
}

export interface RiskScore {
  overall: number; // 0-100
  level: RiskLevel;
  factors: RiskFactor[];
  generatedAt: string; // ISO datetime
}

// ============================================================
// Report Types
// ============================================================

export type ReportLanguage = 'en' | 'pl' | 'de';

export type ReportStatus = 'pending' | 'processing' | 'completed' | 'failed';

export interface Report {
  id: string;
  userId?: string;
  guestEmail?: string;
  companyEdrpou: string;
  companyName: string;
  language: ReportLanguage;
  riskScore: number;
  riskLevel: RiskLevel;
  pdfUrl?: string;
  status: ReportStatus;
  createdAt: string; // ISO datetime
}

// ============================================================
// User / Auth Types
// ============================================================

export type Plan = 'free' | 'starter' | 'professional' | 'enterprise';

export interface User {
  id: string;
  email: string;
  fullName: string;
  company?: string;
  plan: Plan;
  reportsRemaining: number;
  stripeCustomerId?: string;
  createdAt: string; // ISO datetime
}

// ============================================================
// Search Types
// ============================================================

export interface SearchResult {
  edrpou: string;
  name: string;
  nameEn: string;
  status: CompanyData['status'];
  address: string;
  activities: string[];
}

// ============================================================
// API Response Type
// ============================================================

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}

// ============================================================
// Pricing Types
// ============================================================

export type PlanId = 'single' | 'starter' | 'professional' | 'enterprise';

export interface PricingPlan {
  id: PlanId;
  name: string;
  price: number;          // EUR
  priceLabel: string;     // formatted e.g. "€29"
  period: 'once' | 'month';
  reports: number | null; // null = unlimited
  features: string[];
  highlighted: boolean;   // visually emphasized (recommended)
  stripePriceEnvKey: string;
}

// ============================================================
// Monitoring Types
// ============================================================

export type AlertType = 'sanctions' | 'status' | 'founders' | 'financials' | 'court';

export interface MonitoringEntry {
  id: string;
  userId: string;
  companyEdrpou: string;
  companyName: string;
  alertTypes: AlertType[];
  active: boolean;
  createdAt: string;
}
