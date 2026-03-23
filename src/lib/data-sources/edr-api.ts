// EDR API — fetches company data from the Ukrainian open data portal (data.gov.ua)
// Dataset: Unified State Register of Legal Entities (ЄДР)
// Resource ID: 1c7f3815-3259-45e0-bdf1-64dca07ddc10

import type { CompanyBasicInfo, DataSourceResult, Founder } from './types'

const EDR_API_URL = 'https://data.gov.ua/api/3/action/datastore_search'
const EDR_RESOURCE_ID = '1c7f3815-3259-45e0-bdf1-64dca07ddc10'
const HEADERS = { 'User-Agent': 'DataBridge UA/1.0' }
const TIMEOUT_MS = 15_000

// ── Public: fetch single company by EDRPOU ───────────────────────────────────

export async function fetchCompanyFromEDR(edrpou: string): Promise<DataSourceResult<CompanyBasicInfo>> {
  const source = 'data.gov.ua (ЄДР)'
  const fetchedAt = new Date().toISOString()

  try {
    // Primary: exact filter by edrpou field
    const primary = await fetch(
      `${EDR_API_URL}?resource_id=${EDR_RESOURCE_ID}&filters=${encodeURIComponent(JSON.stringify({ edrpou }))}`,
      { headers: HEADERS, signal: AbortSignal.timeout(TIMEOUT_MS) }
    )

    if (primary.ok) {
      const json = await primary.json()
      const result = parseEDRResponse(json, edrpou, source, fetchedAt)
      if (result.data) return result
    }

    // Fallback: free-text query
    const fallback = await fetch(
      `${EDR_API_URL}?resource_id=${EDR_RESOURCE_ID}&q=${encodeURIComponent(edrpou)}`,
      { headers: HEADERS, signal: AbortSignal.timeout(TIMEOUT_MS) }
    )

    if (!fallback.ok) {
      return { available: false, data: null, error: `EDR API returned ${fallback.status}`, source, fetchedAt }
    }

    return parseEDRResponse(await fallback.json(), edrpou, source, fetchedAt)

  } catch (err) {
    console.error('[edr-api] fetchCompanyFromEDR failed:', err)
    return { available: false, data: null, error: String(err), source, fetchedAt }
  }
}

// ── Public: search companies by name or EDRPOU ───────────────────────────────

export async function searchCompaniesEDR(query: string): Promise<DataSourceResult<CompanyBasicInfo[]>> {
  const source = 'data.gov.ua (ЄДР)'
  const fetchedAt = new Date().toISOString()

  try {
    const response = await fetch(
      `${EDR_API_URL}?resource_id=${EDR_RESOURCE_ID}&q=${encodeURIComponent(query)}&limit=10`,
      { headers: HEADERS, signal: AbortSignal.timeout(TIMEOUT_MS) }
    )

    if (!response.ok) {
      return { available: false, data: null, error: `EDR search returned ${response.status}`, source, fetchedAt }
    }

    const json = await response.json()
    const records: Record<string, unknown>[] = json?.result?.records ?? []

    const companies: CompanyBasicInfo[] = records.map((r) => ({
      edrpou:           String(r.edrpou ?? r.code ?? ''),
      name:             String(r.name ?? r.full_name ?? r.officialName ?? 'Unknown'),
      status:           mapStatus(String(r.stan ?? r.status ?? '')),
      registrationDate: r.registration_date ? String(r.registration_date) : undefined,
      address:          r.address ? String(r.address) : undefined,
      activities:       r.kved ? [String(r.kved)] : [],
      founders:         parseFounders(r),
    }))

    return { available: true, data: companies, source, fetchedAt }

  } catch (err) {
    console.error('[edr-api] searchCompaniesEDR failed:', err)
    return { available: false, data: null, error: String(err), source, fetchedAt }
  }
}

// ── Internal helpers ─────────────────────────────────────────────────────────

function parseEDRResponse(
  json: unknown,
  edrpou: string,
  source: string,
  fetchedAt: string,
): DataSourceResult<CompanyBasicInfo> {
  const records = (
    (json as { result?: { records?: unknown[] } })?.result?.records ?? []
  ) as Record<string, unknown>[]

  if (records.length === 0) {
    return { available: true, data: null, error: `Company ${edrpou} not found in EDR`, source, fetchedAt }
  }

  const r = records[0]

  const company: CompanyBasicInfo = {
    edrpou:           String(r.edrpou ?? r.code ?? edrpou),
    name:             String(r.name ?? r.full_name ?? r.officialName ?? 'Unknown'),
    status:           mapStatus(String(r.stan ?? r.status ?? '')),
    registrationDate: r.registration_date ? String(r.registration_date) : undefined,
    address:          r.address ?? r.location ? String(r.address ?? r.location) : undefined,
    activities:       r.kved ? [String(r.kved)] : (Array.isArray(r.activities) ? (r.activities as unknown[]).map(String) : []),
    authorizedCapital:r.authorized_capital ? String(r.authorized_capital) : undefined,
    founders:         parseFounders(r),
  }

  return { available: true, data: company, source, fetchedAt }
}

function mapStatus(status: string): CompanyBasicInfo['status'] {
  const s = status.toLowerCase()
  if (s.includes('зареєстровано') || s.includes('active') || s.includes('діюч')) return 'active'
  if (s.includes('припинено') || s.includes('terminated') || s.includes('ліквідовано')) return 'terminated'
  if (s.includes('процес') || s.includes('process') || s.includes('реорганізац')) return 'in_process'
  return 'inactive'
}

function parseFounders(r: Record<string, unknown>): Founder[] {
  if (Array.isArray(r.founders)) {
    return (r.founders as Record<string, unknown>[]).map((f) => ({
      name:    String(f.name ?? f.full_name ?? 'Unknown'),
      role:    String(f.role ?? 'Founder'),
      share:   f.share !== undefined ? String(f.share) : undefined,
      country: f.country ? String(f.country) : 'UA',
    }))
  }

  if (r.founder ?? r.head) {
    return [{ name: String(r.founder ?? r.head), role: 'Director' }]
  }

  return []
}
