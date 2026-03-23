// Sanctions checker — queries OFAC SDN, EU Consolidated, UK HMT, UA NAZK in parallel.
// All checkers are fire-and-forget: one failure never blocks the others.

import type { SanctionMatch, DataSourceResult } from './types'

const TIMEOUT_MS = 10_000
const HEADERS = { 'User-Agent': 'DataBridge UA/1.0' }

// ── Public ───────────────────────────────────────────────────────────────────

export async function checkAllSanctions(
  companyName: string,
  edrpou: string,
  founderNames: string[] = [],
): Promise<DataSourceResult<SanctionMatch[]>> {
  const source = 'Combined Sanctions (OFAC + EU + UK + UA)'
  const fetchedAt = new Date().toISOString()

  const namesToCheck = [companyName, ...founderNames].filter(Boolean)

  const [ofac, eu, uk, nazk] = await Promise.allSettled([
    checkOFAC(namesToCheck),
    checkEUSanctions(namesToCheck),
    checkUKSanctions(),
    checkUANAZK(companyName, edrpou),
  ])

  const allMatches: SanctionMatch[] = [
    ...(ofac.status  === 'fulfilled' ? ofac.value  : [{ list: 'OFAC SDN',       matchType: 'none' as const, source: 'OFAC API',       details: 'Check unavailable' }]),
    ...(eu.status    === 'fulfilled' ? eu.value    : [{ list: 'EU Consolidated', matchType: 'none' as const, source: 'EU Sanctions DB', details: 'Check unavailable' }]),
    ...(uk.status    === 'fulfilled' ? uk.value    : [{ list: 'UK HMT',          matchType: 'none' as const, source: 'UK HMT List',     details: 'Check unavailable' }]),
    ...(nazk.status  === 'fulfilled' ? nazk.value  : [{ list: 'UA NAZK',         matchType: 'none' as const, source: 'NAZK API',        details: 'Check unavailable' }]),
  ]

  return { available: true, data: allMatches, source, fetchedAt }
}

// ── OFAC SDN (USA) ───────────────────────────────────────────────────────────

async function checkOFAC(names: string[]): Promise<SanctionMatch[]> {
  const matches: SanctionMatch[] = []

  for (const name of names) {
    try {
      const res = await fetch(
        `https://search.ofac-api.com/v3?name=${encodeURIComponent(name)}&score=85`,
        { headers: HEADERS, signal: AbortSignal.timeout(TIMEOUT_MS) }
      )

      if (!res.ok) continue

      const json = await res.json() as { results?: unknown[]; matches?: unknown[] }
      const found: Record<string, unknown>[] = (json.results ?? json.matches ?? []) as Record<string, unknown>[]

      const hits = found.filter((m) => ((m.score ?? m.matchRate ?? 0) as number) > 85)

      if (hits.length > 0) {
        matches.push({
          list:        'OFAC SDN',
          matchType:   'exact',
          details:     `Match found for "${name}" — ${hits.length} entr${hits.length === 1 ? 'y' : 'ies'}`,
          source:      'OFAC API',
          matchedName: name,
          confidence:  (hits[0].score ?? hits[0].matchRate) as number | undefined,
        })
      }
    } catch (err) {
      console.error('[sanctions/ofac] Error checking name:', name, err)
    }
  }

  if (matches.length === 0) {
    matches.push({ list: 'OFAC SDN', matchType: 'none', source: 'OFAC API' })
  }

  return matches
}

// ── EU Consolidated Sanctions ────────────────────────────────────────────────
// Production note: the full XML is ~15 MB. Cache it locally (Redis/KV) with a
// 24 h TTL and do an in-memory substring search rather than fetching per request.

async function checkEUSanctions(names: string[]): Promise<SanctionMatch[]> {
  const matches: SanctionMatch[] = []

  for (const name of names) {
    try {
      const res = await fetch(
        'https://webgate.ec.europa.eu/fsd/fsf/public/files/xmlFullSanctionsList_1_1/content?token=dG9rZW4tMjAxNw',
        { signal: AbortSignal.timeout(TIMEOUT_MS) }
      )

      if (!res.ok) continue

      const xml = await res.text()
      if (xml.toLowerCase().includes(name.toLowerCase().trim())) {
        matches.push({
          list:        'EU Consolidated',
          matchType:   'partial',
          details:     `Potential match for "${name}" in EU sanctions list`,
          source:      'EU Sanctions DB',
          matchedName: name,
        })
      }
    } catch (err) {
      console.error('[sanctions/eu] Error checking name:', name, err)
    }
  }

  if (matches.length === 0) {
    matches.push({ list: 'EU Consolidated', matchType: 'none', source: 'EU Sanctions DB' })
  }

  return matches
}

// ── UK HMT Sanctions ─────────────────────────────────────────────────────────
// Production note: download CSV from assets.publishing.service.gov.uk and cache.
// MVP: returns "none" — local CSV search to be implemented in Tier 2.

async function checkUKSanctions(): Promise<SanctionMatch[]> {
  return [{ list: 'UK HMT', matchType: 'none', source: 'UK HMT Sanctions List' }]
}

// ── UA NAZK (РНБО) Sanctions ─────────────────────────────────────────────────

async function checkUANAZK(companyName: string, edrpou: string): Promise<SanctionMatch[]> {
  const matches: SanctionMatch[] = []

  // Search by name
  try {
    const res = await fetch(
      `https://sanctions-t.nazk.gov.ua/api/v2/sanction?name=${encodeURIComponent(companyName)}`,
      { headers: HEADERS, signal: AbortSignal.timeout(TIMEOUT_MS) }
    )

    if (res.ok) {
      const json = await res.json() as { data?: unknown[]; results?: unknown[] } | unknown[]
      const results: unknown[] = Array.isArray(json)
        ? json
        : ((json as { data?: unknown[]; results?: unknown[] }).data ?? (json as { data?: unknown[]; results?: unknown[] }).results ?? [])

      if (results.length > 0) {
        matches.push({
          list:        'UA NAZK',
          matchType:   'exact',
          details:     `Found on Ukrainian RNBO sanctions list — ${results.length} entr${results.length === 1 ? 'y' : 'ies'}`,
          source:      'NAZK Sanctions API',
          matchedName: companyName,
        })
      }
    }
  } catch (err) {
    console.error('[sanctions/nazk] Name search failed:', err)
  }

  // Search by EDRPOU (only if name search returned nothing)
  if (matches.length === 0 && edrpou) {
    try {
      const res = await fetch(
        `https://sanctions-t.nazk.gov.ua/api/v2/sanction?edrpou=${encodeURIComponent(edrpou)}`,
        { headers: HEADERS, signal: AbortSignal.timeout(TIMEOUT_MS) }
      )

      if (res.ok) {
        const json = await res.json() as { data?: unknown[]; results?: unknown[] } | unknown[]
        const results: unknown[] = Array.isArray(json)
          ? json
          : ((json as { data?: unknown[]; results?: unknown[] }).data ?? (json as { data?: unknown[]; results?: unknown[] }).results ?? [])

        if (results.length > 0) {
          matches.push({
            list:        'UA NAZK',
            matchType:   'exact',
            details:     `EDRPOU ${edrpou} found on Ukrainian RNBO sanctions list`,
            source:      'NAZK Sanctions API',
            matchedName: edrpou,
          })
        }
      }
    } catch (err) {
      console.error('[sanctions/nazk] EDRPOU search failed:', err)
    }
  }

  if (matches.length === 0) {
    matches.push({ list: 'UA NAZK', matchType: 'none', source: 'NAZK Sanctions API' })
  }

  return matches
}
