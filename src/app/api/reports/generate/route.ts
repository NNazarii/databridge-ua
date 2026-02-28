import { NextRequest, NextResponse } from 'next/server';
import { GenerateReportSchema } from '@/lib/schemas';
import { generateReport } from '@/lib/services/report-generator';
import type { ApiResponse } from '@/types';

interface GenerateResult {
  reportId:    string;
  companyName: string;
  riskScore:   number;
  language:    string;
  status:      'ready';
  pdfUrl:      null;
}

export async function POST(
  req: NextRequest,
): Promise<NextResponse<ApiResponse<GenerateResult>>> {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ success: false, error: 'Invalid JSON body' }, { status: 400 });
  }

  const parsed = GenerateReportSchema.safeParse(body);
  if (!parsed.success) {
    const message = parsed.error.issues[0]?.message ?? 'Invalid request';
    return NextResponse.json({ success: false, error: message }, { status: 422 });
  }

  const { edrpou, language } = parsed.data;

  const result = await generateReport(edrpou, language);
  if (!result) {
    return NextResponse.json({ success: false, error: 'Company not found' }, { status: 404 });
  }

  return NextResponse.json({
    success: true,
    data: {
      reportId:    result.report.id,
      companyName: result.report.companyName,
      riskScore:   result.report.riskScore,
      language:    result.report.language,
      status:      'ready',
      pdfUrl:      null,
    },
  });
}
