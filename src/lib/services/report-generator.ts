import { randomUUID }                    from 'crypto';
import { getCompanyByEdrpou }            from '@/lib/data-sources/edr';
import { calculateRiskScore }            from '@/lib/services/risk-scorer';
import { generateReportPDF, type ReportData } from '@/lib/services/pdf-generator';
import { uploadReportPDF }               from '@/lib/services/supabase-storage';
import { sendReportEmail }               from '@/lib/services/email';
import { createSupabaseAdminClient }     from '@/lib/supabase';
import { formatUAH }                     from '@/lib/utils';
import type { CompanyData, Report, ReportLanguage, RiskScore } from '@/types';

// ── Legacy type (used by /api/reports/generate preview route) ──

export interface GeneratedReport {
  report:    Omit<Report, 'pdfUrl'>;
  company:   CompanyData;
  riskScore: RiskScore;
}

// ── Legacy function: fast preview without PDF generation ───────

export async function generateReportPreview(
  edrpou:   string,
  language: ReportLanguage,
): Promise<GeneratedReport | null> {
  const company = await getCompanyByEdrpou(edrpou);
  if (!company) return null;

  const riskScore = calculateRiskScore(company);

  const report: Omit<Report, 'pdfUrl'> = {
    id:            randomUUID(),
    companyEdrpou: company.edrpou,
    companyName:   company.name,
    language,
    riskScore:     riskScore.overall,
    riskLevel:     riskScore.level,
    status:        'completed',
    createdAt:     new Date().toISOString(),
  };

  return { report, company, riskScore };
}

// ── Helper: map CompanyData → ReportData ──────────────────────

function buildReportData(
  company:   CompanyData,
  riskScore: RiskScore,
  reportId:  string,
  language:  string,
): ReportData {
  // Sanctions
  const sanctions: ReportData['sanctions'] =
    company.sanctions.length > 0
      ? company.sanctions.map((s) => ({
          list:    s.list.replace('_', ' '),
          status:  'match' as const,
          details: `${s.matchType} match · score ${s.matchScore}${s.addedDate ? ` · added ${s.addedDate}` : ''}`,
        }))
      : [{ list: 'All lists (OFAC, EU, UK, UA)', status: 'clear' as const }];

  // Founders / beneficial owners
  const founders: ReportData['founders'] = [
    ...company.beneficialOwners.map((o) => ({
      name:      o.name,
      role:      `Beneficial Owner${o.isPep ? ' (PEP)' : ''}`,
      ownership: `${o.ownershipPercent}% · ${o.country}`,
    })),
    ...company.founders
      .filter((f) => !company.beneficialOwners.some((bo) => bo.name === f.name))
      .map((f) => ({
        name:      f.name,
        role:      f.type === 'individual' ? 'Founder (Individual)' : 'Founder (Entity)',
        ownership: `${f.share}%${f.country ? ` · ${f.country}` : ''}`,
      })),
  ];

  // Financials
  const financials: ReportData['financials'] = company.financials.map((f) => ({
    year:      f.year,
    revenue:   formatUAH(f.revenue),
    profit:    formatUAH(f.profit),
    employees: f.employees,
  }));

  // Legal cases
  const legalCases: ReportData['legalCases'] = company.courtCases.map((cc) => ({
    caseNumber: cc.id,
    court:      'Ukrainian Commercial Court',
    status:     cc.status,
    date:       cc.date,
  }));

  // Key findings
  const keyFindings: string[] = [];

  if (company.sanctions.length > 0) {
    keyFindings.push(
      `Sanctions exposure: ${company.sanctions.length} match(es) detected across international lists.`,
    );
  } else {
    keyFindings.push('No sanctions matches found across OFAC, EU, UK, and Ukrainian registries.');
  }

  const openCases = company.courtCases.filter((cc) => cc.status !== 'closed');
  if (openCases.length > 0) {
    keyFindings.push(`${openCases.length} open legal proceeding(s) in Ukrainian courts.`);
  }

  const hasPep = company.beneficialOwners.some((o) => o.isPep);
  if (hasPep) {
    keyFindings.push('Politically Exposed Person (PEP) identified in the beneficial ownership structure.');
  }

  const latest = company.financials[0];
  if (latest) {
    if (latest.profit < 0) {
      keyFindings.push(`Net loss of ${formatUAH(Math.abs(latest.profit))} recorded in ${latest.year}.`);
    } else {
      keyFindings.push(`Profitable in ${latest.year}: net income of ${formatUAH(latest.profit)}.`);
    }
  }

  if (company.founders.some((f) => f.type === 'entity' && f.country !== 'UA')) {
    keyFindings.push('Foreign entity participation detected in the ownership structure.');
  }

  keyFindings.push(`Composite risk score: ${riskScore.overall}/100 (${riskScore.level} risk).`);

  return {
    reportId:   reportId,
    companyName: company.nameEn || company.name,
    edrpou:     company.edrpou,
    generatedAt: new Date().toISOString(),
    language,
    riskScore:  riskScore.overall,
    riskLevel:  riskScore.level,
    sanctions,
    founders,
    financials,
    legalCases,
    keyFindings,
  };
}

// ── Demo data helpers ─────────────────────────────────────────
// TODO Task 31: Replace demo data with real Ukrainian API data

function hashCode(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash |= 0;
  }
  return hash;
}

function getRiskLevel(score: number): 'low' | 'medium' | 'high' | 'critical' {
  if (score <= 30) return 'low';
  if (score <= 60) return 'medium';
  if (score <= 80) return 'high';
  return 'critical';
}

function buildDemoReportData(
  edrpou:   string,
  reportId: string,
  language: string,
): ReportData {
  const riskScore = Math.abs(hashCode(edrpou)) % 100;
  const riskLevel = getRiskLevel(riskScore);

  return {
    reportId,
    companyName: `Company ${edrpou}`,
    edrpou,
    generatedAt: new Date().toISOString(),
    language,
    riskScore,
    riskLevel,
    sanctions: [
      { list: 'OFAC SDN',          status: 'clear' },
      { list: 'EU Sanctions List', status: 'clear' },
      { list: 'UK Sanctions',      status: 'clear' },
      {
        list:    'UA NACP',
        status:  riskScore > 60 ? 'match' : 'clear',
        details: riskScore > 60 ? 'Beneficial owner flagged' : undefined,
      },
    ],
    founders: [
      { name: 'Іван Петренко', role: 'Director',   ownership: '60%' },
      { name: 'Олена Коваль',  role: 'Co-founder', ownership: '40%' },
    ],
    financials: [
      { year: 2023, revenue: '€2.4M', profit: '€180K', employees: 45 },
      { year: 2022, revenue: '€1.9M', profit: '€120K', employees: 38 },
      { year: 2021, revenue: '€1.2M', profit: '€85K',  employees: 30 },
    ],
    legalCases: [
      {
        caseNumber: '910/1234/23',
        court:      'Господарський суд м. Києва',
        status:     'Closed',
        date:       '2023-06-15',
      },
    ],
    keyFindings: [
      'Company shows consistent revenue growth over 3 years',
      'All major international sanctions lists cleared',
      riskScore > 60
        ? 'One beneficial owner flagged on UA NACP list'
        : 'No sanctions flags detected',
      'No active legal proceedings',
    ],
  };
}

// ── Full PDF generation pipeline ──────────────────────────────

export async function generateReport(params: {
  edrpou:   string;
  language: string;
  userId?:  string; // undefined / null for guest purchases
  reportId: string;
}): Promise<{ pdfUrl: string; reportData: ReportData }> {
  const { edrpou, language, reportId } = params;
  const userId = params.userId || 'guest';
  const supabase = createSupabaseAdminClient();

  try {
    // TODO Task 31: Replace demo data with real Ukrainian API data
    const reportData = buildDemoReportData(edrpou, reportId, language);

    // Generate PDF
    const pdfBuffer = await generateReportPDF(reportData);

    // Upload to Supabase Storage
    const pdfUrl = await uploadReportPDF(userId, reportId, pdfBuffer);

    // Update report row in DB
    // Admin client bypasses RLS; reportId alone is sufficient (guest reports
    // have user_id = NULL so no user_id filter is applied).
    const { error: dbError } = await supabase
      .from('reports')
      .update({
        status:       'ready',
        pdf_url:      pdfUrl,
        completed_at: new Date().toISOString(),
        risk_score:   reportData.riskScore,
        risk_level:   reportData.riskLevel,
        company_name: reportData.companyName,
      })
      .eq('id', reportId);

    if (dbError) {
      console.error('[report-generator] DB update failed:', dbError.message);
      // Non-fatal — PDF was generated and uploaded; log and continue
    }

    return { pdfUrl, reportData };
  } catch (err) {
    console.error('[report-generator] generateReport failed:', err);

    // Mark report as failed in DB
    await Promise.resolve(
      supabase
        .from('reports')
        .update({ status: 'failed' })
        .eq('id', reportId),
    ).catch(() => undefined);

    throw err;
  }
}

// ── Async fire-and-forget wrapper ─────────────────────────────
// Generates the PDF, updates DB to 'ready', then sends the report email.
// All errors are caught internally — never throws.

export async function generateReportAsync(params: {
  reportId: string;
  edrpou:   string;
  language: string;
  userId?:  string; // undefined for guest purchases
  email:    string;
}): Promise<void> {
  const { reportId, edrpou, language, userId, email } = params;
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? '';

  try {
    const { reportData } = await generateReport({ edrpou, language, userId, reportId });

    if (email) {
      await sendReportEmail({
        to:          email,
        companyName: reportData.companyName,
        edrpou:      reportData.edrpou,
        riskScore:   reportData.riskScore,
        riskLevel:   reportData.riskLevel as 'low' | 'medium' | 'high' | 'critical',
        keyFindings: reportData.keyFindings,
        downloadUrl: `${appUrl}/api/reports/download/${reportId}`,
        dashboardUrl: `${appUrl}/dashboard`,
      });
    }
  } catch (err) {
    // generateReport already set DB status='failed' on error
    console.error('[report-generator] generateReportAsync error (reportId:', reportId, '):', err);
  }
}
