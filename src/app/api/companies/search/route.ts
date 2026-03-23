import { NextRequest, NextResponse } from 'next/server';
import { SearchSchema } from '@/lib/schemas';
import { searchCompanies as searchDemo } from '@/lib/data-sources/edr';
import { searchCompanies as searchEDR } from '@/lib/data-sources';
import { isEdrpouQuery } from '@/lib/utils';
import type { ApiResponse, SearchResult } from '@/types';
import type { CompanyBasicInfo } from '@/lib/data-sources/types';

// Map data-source CompanyBasicInfo → app SearchResult
function toSearchResult(c: CompanyBasicInfo): SearchResult {
  // data-source status may include 'terminated' | 'in_process' — map to app status
  const statusMap: Record<string, SearchResult['status']> = {
    active:     'active',
    inactive:   'inactive',
    terminated: 'inactive',
    in_process: 'inactive',
  }
  return {
    edrpou:     c.edrpou,
    name:       c.name,
    nameEn:     c.nameEn   ?? '',
    status:     statusMap[c.status] ?? 'inactive',
    address:    c.address  ?? '',
    activities: c.activities ?? [],
  }
}

export async function POST(req: NextRequest): Promise<NextResponse<ApiResponse<SearchResult[]>>> {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ success: false, error: 'Invalid JSON body' }, { status: 400 });
  }

  const parsed = SearchSchema.safeParse(body);
  if (!parsed.success) {
    const message = parsed.error.issues[0]?.message ?? 'Invalid request';
    return NextResponse.json({ success: false, error: message }, { status: 422 });
  }

  const { query, type } = parsed.data;
  const resolvedType = type ?? (isEdrpouQuery(query) ? 'edrpou' : 'name');

  // Try real EDR API first
  try {
    const realResults = await searchEDR(query);
    if (realResults.length > 0) {
      console.log(`[search] EDR returned ${realResults.length} result(s) for "${query}"`);
      return NextResponse.json({ success: true, data: realResults.map(toSearchResult) });
    }
    console.log(`[search] EDR returned no results for "${query}" — falling back to demo`);
  } catch (err) {
    console.warn(`[search] EDR search failed for "${query}":`, err, '— falling back to demo');
  }

  // Fall back to demo data
  const demoResults = await searchDemo(query, resolvedType);
  return NextResponse.json({ success: true, data: demoResults });
}
