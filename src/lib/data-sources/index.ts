// Unified data aggregator — fetches Tier 1 sources in parallel, caches in Supabase.
// Import path: '@/lib/data-sources'

import type { CompanyData, CompanyBasicInfo, SanctionMatch, CourtCase } from './types'
import { fetchCompanyFromEDR, searchCompaniesEDR } from './edr-api'
import { checkAllSanctions } from './sanctions'
import { fetchCourtCases } from './courts'
import { createSupabaseAdminClient } from '@/lib/supabase'

export type { CompanyData, CompanyBasicInfo, SanctionMatch, CourtCase } from './types'

const CACHE_TTL_HOURS = 24

// ── Public: fetch full company data ─────────────────────────────────────────

export async function fetchCompanyData(edrpou: string): Promise<CompanyData> {
  console.log(`[data-sources] Fetching EDRPOU: ${edrpou}`)

  // 1 — Check Supabase cache
  const cached = await getCachedCompany(edrpou)
  if (cached) {
    console.log(`[data-sources] Cache hit for ${edrpou} (quality: ${cached.dataQuality}%)`)
    return cached
  }

  // 2 — Fetch basic company info first (needed for sanctions/courts searches)
  const edrResult = await fetchCompanyFromEDR(edrpou).catch((err) => ({
    available: false as const,
    data: null,
    error: String(err),
    source: 'data.gov.ua (ЄДР)',
    fetchedAt: new Date().toISOString(),
  }))

  const companyName  = edrResult.data?.name ?? `Company ${edrpou}`
  const founderNames = (edrResult.data?.founders ?? []).map((f) => f.name)

  console.log(`[data-sources] EDR: ${edrResult.available ? `found "${companyName}"` : `unavailable — ${edrResult.error}`}`)

  // 3 — Fetch sanctions + courts in parallel (now that we have the company name)
  const [sanctionsResult, courtsResult] = await Promise.allSettled([
    checkAllSanctions(companyName, edrpou, founderNames),
    fetchCourtCases(edrpou, companyName),
  ])

  const sanctions = sanctionsResult.status === 'fulfilled'
    ? sanctionsResult.value
    : { available: false as const, data: null, error: 'Sanctions check failed', source: 'Combined Sanctions', fetchedAt: new Date().toISOString() }

  const courts = courtsResult.status === 'fulfilled'
    ? courtsResult.value
    : { available: false as const, data: null, error: 'Court registry failed', source: 'ЄДРСР', fetchedAt: new Date().toISOString() }

  console.log(`[data-sources] Sanctions: ${sanctions.available ? `${sanctions.data?.length ?? 0} entries` : 'unavailable'}`)
  console.log(`[data-sources] Courts: ${courts.available ? `${courts.data?.length ?? 0} cases` : 'unavailable'}`)

  // 4 — Optional Tier 2: Opendatabot (only if API key is configured)
  let opendatabotData: { financials?: CompanyData['financials']; beneficialOwners?: CompanyData['beneficialOwners']; licenses?: CompanyData['licenses'] } | null = null

  if (process.env.OPENDATABOT_API_KEY) {
    try {
      const { fetchFromOpendatabot } = await import('./opendatabot')
      const odb = await fetchFromOpendatabot(edrpou)
      if (odb.available && odb.data) {
        opendatabotData = odb.data
        console.log(`[data-sources] Opendatabot: available`)
      }
    } catch (err) {
      console.error('[data-sources] Opendatabot import/fetch failed:', err)
    }
  }

  // 5 — Assemble dataSources metadata
  const dataSources: CompanyData['dataSources'] = [
    { name: 'data.gov.ua (ЄДР)',         available: edrResult.available,   fetchedAt: edrResult.fetchedAt,   error: edrResult.error },
    { name: 'Sanctions (OFAC+EU+UK+UA)', available: sanctions.available,   fetchedAt: sanctions.fetchedAt,   error: sanctions.error },
    { name: 'Court Registry (ЄДРСР)',    available: courts.available,      fetchedAt: courts.fetchedAt,      error: courts.error   },
  ]

  if (process.env.OPENDATABOT_API_KEY) {
    dataSources.push({
      name:      'Opendatabot',
      available: opendatabotData !== null,
      fetchedAt: new Date().toISOString(),
    })
  }

  const dataQuality = Math.round(
    (dataSources.filter((s) => s.available).length / dataSources.length) * 100
  )

  // 6 — Build CompanyData
  const companyData: CompanyData = {
    edrpou,
    name:             edrResult.data?.name             ?? companyName,
    nameEn:           edrResult.data?.nameEn,
    status:           edrResult.data?.status           ?? 'active',
    registrationDate: edrResult.data?.registrationDate,
    address:          edrResult.data?.address,
    activities:       edrResult.data?.activities       ?? [],
    authorizedCapital:edrResult.data?.authorizedCapital,
    founders:         edrResult.data?.founders         ?? [],
    sanctions:        sanctions.data ?? [],
    courtCases:       courts.data    ?? [],
    financials:       opendatabotData?.financials,
    beneficialOwners: opendatabotData?.beneficialOwners,
    licenses:         opendatabotData?.licenses,
    dataSources,
    dataQuality,
  }

  console.log(`[data-sources] Done: "${companyData.name}" — quality ${dataQuality}% (${dataSources.filter((s) => s.available).length}/${dataSources.length} sources)`)

  // 7 — Cache the result
  await cacheCompanyData(edrpou, companyData)

  return companyData
}

// ── Public: search companies ─────────────────────────────────────────────────

export async function searchCompanies(query: string): Promise<CompanyBasicInfo[]> {
  const result = await searchCompaniesEDR(query).catch((err) => {
    console.error('[data-sources] Search failed:', err)
    return { available: false as const, data: null, error: String(err), source: 'data.gov.ua', fetchedAt: new Date().toISOString() }
  })

  if (result.available && result.data && result.data.length > 0) {
    return result.data
  }

  return []
}

// ── Cache helpers ────────────────────────────────────────────────────────────

async function getCachedCompany(edrpou: string): Promise<CompanyData | null> {
  try {
    const supabase = createSupabaseAdminClient()
    const { data, error } = await supabase
      .from('companies')
      .select('data_json, last_updated')
      .eq('edrpou', edrpou)
      .single()

    if (error || !data) return null

    const hoursOld = (Date.now() - new Date(data.last_updated as string).getTime()) / 3_600_000
    if (hoursOld > CACHE_TTL_HOURS) {
      console.log(`[data-sources] Cache expired for ${edrpou} (${hoursOld.toFixed(1)}h old)`)
      return null
    }

    return data.data_json as CompanyData
  } catch {
    return null
  }
}

async function cacheCompanyData(edrpou: string, data: CompanyData): Promise<void> {
  try {
    const supabase = createSupabaseAdminClient()
    await supabase
      .from('companies')
      .upsert({
        edrpou,
        name:          data.name,
        data_json:     data,
        data_sources:  data.dataSources.filter((s) => s.available).map((s) => s.name),
        data_quality:  data.dataQuality,
        last_updated:  new Date().toISOString(),
      }, { onConflict: 'edrpou' })
  } catch (err) {
    console.error('[data-sources] Cache write failed:', err)
  }
}
