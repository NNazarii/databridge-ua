// ЄДРСР — Unified State Registry of Court Decisions (Єдиний державний реєстр судових рішень)
// The registry does not expose a stable public JSON API; this implementation
// tries the known search endpoint and degrades gracefully on failure.

import type { CourtCase, DataSourceResult } from './types'

const BASE_URL = 'https://reyestr.court.gov.ua'
const HEADERS  = { 'User-Agent': 'DataBridge UA/1.0', 'Accept': 'application/json' }
const TIMEOUT_MS = 20_000  // court registry is slow

// ── Public ───────────────────────────────────────────────────────────────────

export async function fetchCourtCases(
  edrpou: string,
  companyName: string,
): Promise<DataSourceResult<CourtCase[]>> {
  const source    = 'Реєстр судових рішень (ЄДРСР)'
  const fetchedAt = new Date().toISOString()

  // Try EDRPOU first, then company name as fallback
  for (const term of [edrpou, companyName]) {
    try {
      const res = await fetch(
        `${BASE_URL}/Review/GetCourts?SearchExpression=${encodeURIComponent(term)}&Page=1&PageSize=20`,
        { headers: HEADERS, signal: AbortSignal.timeout(TIMEOUT_MS) }
      )

      if (!res.ok) {
        console.log(`[courts] Registry returned ${res.status} for term="${term}"`)
        continue
      }

      const json: unknown = await res.json()
      const result = parseCourtResponse(json, source, fetchedAt)

      if (result.available && result.data && result.data.length > 0) {
        return result
      }
    } catch (err) {
      // Court registry is often rate-limited or unavailable — log and try next term
      console.error(`[courts] Fetch failed for term="${term}":`, err)
    }
  }

  // Both attempts failed or returned empty
  return { available: false, data: null, error: 'Court registry unavailable or no cases found', source, fetchedAt }
}

// ── Internal helpers ─────────────────────────────────────────────────────────

function parseCourtResponse(json: unknown, source: string, fetchedAt: string): DataSourceResult<CourtCase[]> {
  const obj  = json as Record<string, unknown>
  const raw  = (obj?.items ?? obj?.results ?? obj?.data ?? []) as unknown[]

  if (!Array.isArray(raw) || raw.length === 0) {
    return { available: true, data: [], source, fetchedAt }
  }

  const cases: CourtCase[] = raw.slice(0, 50).map((item) => {
    const r = item as Record<string, unknown>
    return {
      caseNumber:  String(r.caseNumber  ?? r.case_number ?? r.number      ?? 'N/A'),
      court:       String(r.court       ?? r.courtName   ?? r.court_name  ?? 'Unknown court'),
      type:        mapCaseType(String(r.type ?? r.category ?? r.caseType  ?? '')),
      status:      mapCaseStatus(String(r.status ?? r.state              ?? '')),
      date:        String(r.date        ?? r.judgmentDate ?? r.decision_date ?? ''),
      description: String(r.description ?? r.title ?? r.subject          ?? ''),
      role:        r.role ? String(r.role) : undefined,
    }
  })

  return { available: true, data: cases, source, fetchedAt }
}

function mapCaseType(type: string): string {
  const t = type.toLowerCase()
  if (t.includes('господар') || t.includes('commercial') || t.includes('economic')) return 'commercial'
  if (t.includes('цивільн')  || t.includes('civil'))                                 return 'civil'
  if (t.includes('кримінал') || t.includes('criminal'))                              return 'criminal'
  if (t.includes('адмін')    || t.includes('admin'))                                 return 'administrative'
  return type || 'unknown'
}

function mapCaseStatus(status: string): string {
  const s = status.toLowerCase()
  if (s.includes('відкрит') || s.includes('open')   || s.includes('розгляд'))  return 'open'
  if (s.includes('закрит')  || s.includes('closed') || s.includes('завершен')) return 'closed'
  if (s.includes('апеляц')  || s.includes('appeal'))                            return 'appeal'
  return status || 'unknown'
}
