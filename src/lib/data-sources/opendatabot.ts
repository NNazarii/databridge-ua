// Opendatabot API client — Tier 2 (requires paid API key)
// Placeholder implementation. Full mapping in Task 32.

import type { DataSourceResult, FinancialYear } from './types'

interface OpendatabotData {
  financials:      FinancialYear[]
  beneficialOwners:{ name: string; ownershipPercentage: string; country: string; isPEP?: boolean }[]
  licenses:        { type: string; number: string; issuedBy: string; validUntil?: string }[]
}

export async function fetchFromOpendatabot(edrpou: string): Promise<DataSourceResult<OpendatabotData>> {
  const source    = 'Opendatabot API'
  const fetchedAt = new Date().toISOString()

  const apiKey = process.env.OPENDATABOT_API_KEY
  if (!apiKey) {
    return { available: false, data: null, error: 'No API key configured', source, fetchedAt }
  }

  try {
    const res = await fetch(
      `https://opendatabot.ua/api/v3/company/${edrpou}?apiKey=${apiKey}`,
      {
        headers: { 'User-Agent': 'DataBridge UA/1.0' },
        signal: AbortSignal.timeout(15_000),
      }
    )

    if (!res.ok) {
      return { available: false, data: null, error: `Opendatabot returned ${res.status}`, source, fetchedAt }
    }

    const raw = await res.json() as Record<string, unknown>

    // TODO Task 32: implement full field mapping for Opendatabot response
    const data: OpendatabotData = {
      financials:       (raw.financials       as FinancialYear[] | undefined) ?? [],
      beneficialOwners: (raw.beneficiaries    ?? raw.beneficial_owners ?? []) as OpendatabotData['beneficialOwners'],
      licenses:         (raw.licenses         as OpendatabotData['licenses'] | undefined) ?? [],
    }

    return { available: true, data, source, fetchedAt }

  } catch (err) {
    console.error('[opendatabot] Fetch failed:', err)
    return { available: false, data: null, error: String(err), source, fetchedAt }
  }
}
