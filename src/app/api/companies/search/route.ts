import { NextRequest, NextResponse } from 'next/server';
import { SearchSchema } from '@/lib/schemas';
import { searchCompanies } from '@/lib/data-sources/edr';
import { isEdrpouQuery } from '@/lib/utils';
import type { ApiResponse, SearchResult } from '@/types';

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

  const results = await searchCompanies(query, resolvedType);
  return NextResponse.json({ success: true, data: results });
}
