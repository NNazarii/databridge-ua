// Data-source layer types — raw API shapes from external registries.
// These are distinct from the app-level types in src/types/index.ts.
// A mapping layer transforms these into app types before display/storage.

// ── Generic wrapper ──────────────────────────────────────────────────────────

export interface DataSourceResult<T> {
  available: boolean
  data: T | null
  error?: string
  source: string
  fetchedAt: string
}

// ── Company info (EDR layer) ─────────────────────────────────────────────────

export interface Founder {
  name: string
  role: string
  share?: string
  country?: string
}

export interface CompanyBasicInfo {
  edrpou: string
  name: string
  nameEn?: string
  status: 'active' | 'inactive' | 'terminated' | 'in_process'
  registrationDate?: string
  address?: string
  activities?: string[]   // KVED codes / descriptions
  authorizedCapital?: string
  founders?: Founder[]
}

// ── Sanctions ────────────────────────────────────────────────────────────────

export interface SanctionMatch {
  list: string            // 'OFAC SDN' | 'EU Consolidated' | 'UK HMT' | 'UA NAZK'
  matchType: 'exact' | 'partial' | 'none'
  details?: string
  source: string
  matchedName?: string
  confidence?: number
}

// ── Court cases ──────────────────────────────────────────────────────────────

export interface CourtCase {
  caseNumber: string
  court: string
  type: string            // civil | criminal | commercial | administrative
  status: string          // open | closed | appeal
  date: string
  description: string
  role?: string           // plaintiff | defendant
}

// ── Financials ───────────────────────────────────────────────────────────────

export interface FinancialYear {
  year: number
  revenue?: number
  netIncome?: number
  totalAssets?: number
  totalLiabilities?: number
  employees?: number
  currency: string
}

// ── Aggregated company data (output of all Tier 1 fetches) ───────────────────

export interface CompanyData {
  // Basic info (Tier 1 — EDR)
  edrpou: string
  name: string
  nameEn?: string
  status: string
  registrationDate?: string
  address?: string
  activities?: string[]
  authorizedCapital?: string
  founders: Founder[]

  // Sanctions (Tier 1)
  sanctions: SanctionMatch[]

  // Court cases (Tier 1)
  courtCases: CourtCase[]

  // Financials / UBOs / licenses (Tier 2+)
  financials?: FinancialYear[]
  beneficialOwners?: { name: string; ownershipPercentage: string; country: string; isPEP?: boolean }[]
  licenses?: { type: string; number: string; issuedBy: string; validUntil?: string }[]

  // Metadata
  dataSources: { name: string; available: boolean; fetchedAt: string; error?: string }[]
  dataQuality: number    // 0–100: % of sources that responded successfully
}
