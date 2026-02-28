import { NextRequest, NextResponse } from 'next/server';
import { getCompanyByEdrpou } from '@/lib/data-sources/edr';
import { calculateRiskScore } from '@/lib/services/risk-scorer';
import type { ApiResponse, CompanyData, RiskScore } from '@/types';

const EDRPOU_RE = /^\d{5,10}$/;

interface RouteParams { params: Promise<{ edrpou: string }> }
interface Payload { company: CompanyData; riskScore: RiskScore }

export async function GET(
  _req: NextRequest,
  { params }: RouteParams,
): Promise<NextResponse<ApiResponse<Payload>>> {
  const { edrpou } = await params;

  if (!EDRPOU_RE.test(edrpou)) {
    return NextResponse.json(
      { success: false, error: 'EDRPOU must be 5–10 digits' },
      { status: 400 },
    );
  }

  const company = await getCompanyByEdrpou(edrpou);
  if (!company) {
    return NextResponse.json(
      { success: false, error: 'Company not found' },
      { status: 404 },
    );
  }

  const riskScore = calculateRiskScore(company);
  return NextResponse.json({ success: true, data: { company, riskScore } });
}
