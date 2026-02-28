import { randomUUID } from 'crypto';

import { getCompanyByEdrpou } from '@/lib/data-sources/edr';
import { calculateRiskScore } from '@/lib/services/risk-scorer';
import type { CompanyData, Report, ReportLanguage, RiskScore } from '@/types';

// ── Types ────────────────────────────────────────────────────

export interface GeneratedReport {
  /** Report metadata (id, status, scores, language, timestamps). */
  report: Omit<Report, 'pdfUrl'>;
  /** Full company data used to produce the report. */
  company: CompanyData;
  /** Detailed risk breakdown with factor-level scores. */
  riskScore: RiskScore;
}

// ── Public API ───────────────────────────────────────────────

/**
 * Fetch company data from the EDR data source, calculate its risk score,
 * and return a structured report result ready for rendering or PDF export.
 *
 * @param edrpou   8-digit Ukrainian company registration code (ЄДРПОУ)
 * @param language Report output language: 'en' | 'pl' | 'de'
 * @returns        GeneratedReport, or null if the company was not found
 */
export async function generateReport(
  edrpou: string,
  language: ReportLanguage,
): Promise<GeneratedReport | null> {
  const company = await getCompanyByEdrpou(edrpou);
  if (!company) return null;

  const riskScore = calculateRiskScore(company);

  const report: Omit<Report, 'pdfUrl'> = {
    id: randomUUID(),
    companyEdrpou: company.edrpou,
    companyName: company.name,
    language,
    riskScore: riskScore.overall,
    riskLevel: riskScore.level,
    status: 'completed',
    createdAt: new Date().toISOString(),
  };

  return { report, company, riskScore };
}
