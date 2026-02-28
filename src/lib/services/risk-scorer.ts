import type { CompanyData, RiskFactor, RiskLevel, RiskScore, SanctionHit } from '@/types';

// ── Constants ───────────────────────────────────────────────

// Non-EU/EEA secrecy/tax-haven jurisdictions
const OFFSHORE_JURISDICTIONS = new Set(['BVI', 'KY', 'PA', 'LR', 'AG', 'VG', 'TC', 'SC']);

const SANCTION_TYPE_MULTIPLIER: Record<SanctionHit['matchType'], number> = {
  direct: 1.0,   // confirmed entity match
  ubo:    0.85,  // beneficial owner match
  indirect: 0.5, // indirect / network link
};

// ── Factor scorers ──────────────────────────────────────────

function scoreStatus(company: CompanyData): RiskFactor {
  const scores: Record<CompanyData['status'], number> = {
    active:      0,
    inactive:   50,
    liquidating: 75,
    bankrupt:  100,
  };
  const details: Record<CompanyData['status'], string> = {
    active:      'Company is actively registered and operating',
    inactive:    'Company is inactive — elevated operational risk',
    liquidating: 'Company is undergoing liquidation proceedings',
    bankrupt:    'Company has declared bankruptcy',
  };
  return {
    name: 'Company Status',
    weight: 25,
    score: scores[company.status],
    details: details[company.status],
  };
}

function scoreSanctions(company: CompanyData): RiskFactor {
  if (company.sanctions.length === 0) {
    return {
      name: 'Sanctions',
      weight: 30,
      score: 0,
      details: 'No matches on OFAC SDN, EU Consolidated, UK Sanctions, or UA NAZK lists',
    };
  }

  const maxScore = Math.min(
    100,
    Math.max(
      ...company.sanctions.map((h) =>
        Math.round(h.matchScore * SANCTION_TYPE_MULTIPLIER[h.matchType]),
      ),
    ),
  );

  const lists     = [...new Set(company.sanctions.map((h) => h.list))].join(', ');
  const matchTypes = [...new Set(company.sanctions.map((h) => h.matchType))].join(', ');

  return {
    name: 'Sanctions',
    weight: 30,
    score: maxScore,
    details: `Match found on ${lists} — match type: ${matchTypes}`,
  };
}

function scoreFinancials(company: CompanyData): RiskFactor {
  if (company.financials.length === 0) {
    return {
      name: 'Financial Health',
      weight: 20,
      score: 50,
      details: 'No financial data available for assessment',
    };
  }

  const latest = company.financials[0]; // newest year first
  let score = 0;
  const notes: string[] = [];

  // Profitability check
  if (latest.profit < 0) {
    score += 40;
    notes.push('Net loss recorded in most recent reporting year');
  } else {
    const margin = latest.revenue > 0 ? latest.profit / latest.revenue : 0;
    if (margin < 0.02) { score += 20; notes.push('Very low net profit margin (<2%)'); }
    else if (margin < 0.05) { score += 10; notes.push('Low net profit margin (<5%)'); }
  }

  // Year-over-year revenue trend
  if (company.financials.length >= 2) {
    const prev   = company.financials[1];
    const growth = prev.revenue > 0 ? (latest.revenue - prev.revenue) / prev.revenue : 0;
    if      (growth < -0.20) { score += 30; notes.push('Revenue declined >20% YoY'); }
    else if (growth < -0.10) { score += 20; notes.push('Revenue declined >10% YoY'); }
    else if (growth < 0)     { score += 10; notes.push('Revenue declined YoY'); }
  }

  return {
    name: 'Financial Health',
    weight: 20,
    score: Math.min(100, score),
    details: notes.length > 0
      ? notes.join('; ')
      : 'Positive profitability and revenue growth trend',
  };
}

function scoreLegal(company: CompanyData): RiskFactor {
  if (company.courtCases.length === 0) {
    return {
      name: 'Legal Proceedings',
      weight: 15,
      score: 0,
      details: 'No court cases on record',
    };
  }

  const active = company.courtCases.filter((c) => c.status === 'open' || c.status === 'appeal');
  const closed = company.courtCases.filter((c) => c.status === 'closed');

  let score = 0;
  score += Math.min(45, active.length * 15); // 15 pts per active case, cap 45
  score += Math.min(15, closed.length * 5);  // 5 pts per closed case, cap 15

  // Monetary exposure for active cases (5 pts per 500M UAH)
  const activeExposure = active.reduce((sum, c) => sum + (c.amount ?? 0), 0);
  score += Math.min(25, Math.floor(activeExposure / 500_000_000) * 5);

  const details = active.length > 0
    ? `${active.length} active case(s), ${closed.length} closed; active exposure ~${Math.round(activeExposure / 1_000_000).toLocaleString('uk-UA')} M UAH`
    : `${closed.length} closed historical case(s) — no active litigation`;

  return {
    name: 'Legal Proceedings',
    weight: 15,
    score: Math.min(100, score),
    details,
  };
}

function scoreOwnership(company: CompanyData): RiskFactor {
  if (company.beneficialOwners.length === 0) {
    return {
      name: 'Ownership Transparency',
      weight: 10,
      score: 30,
      details: 'No beneficial owners disclosed in public registry',
    };
  }

  let score = 0;
  const flags: string[] = [];

  for (const ubo of company.beneficialOwners) {
    if (ubo.isPep) {
      score += 25;
      flags.push(`${ubo.name} is a Politically Exposed Person (PEP)`);
    }
    if (OFFSHORE_JURISDICTIONS.has(ubo.country)) {
      score += 20;
      flags.push(`UBO domiciled in high-risk offshore jurisdiction (${ubo.country})`);
    }
  }

  return {
    name: 'Ownership Transparency',
    weight: 10,
    score: Math.min(100, score),
    details: flags.length > 0
      ? flags.join('; ')
      : 'Ownership structure is transparent — no PEP or offshore concerns identified',
  };
}

// ── Helpers ─────────────────────────────────────────────────

function getRiskLevel(overall: number): RiskLevel {
  if (overall < 25) return 'low';
  if (overall < 50) return 'medium';
  if (overall < 75) return 'high';
  return 'critical';
}

// ── Public API ───────────────────────────────────────────────

/**
 * Calculate a composite risk score for a Ukrainian company.
 *
 * Factor weights (total = 100%):
 *   Company Status       25%
 *   Sanctions            30%
 *   Financial Health     20%
 *   Legal Proceedings    15%
 *   Ownership Transparency 10%
 *
 * Score range: 0 (lowest risk) → 100 (highest risk)
 */
export function calculateRiskScore(company: CompanyData): RiskScore {
  const factors: RiskFactor[] = [
    scoreStatus(company),
    scoreSanctions(company),
    scoreFinancials(company),
    scoreLegal(company),
    scoreOwnership(company),
  ];

  const overall = Math.round(
    factors.reduce((sum, f) => sum + (f.score * f.weight) / 100, 0),
  );

  return {
    overall,
    level: getRiskLevel(overall),
    factors,
    generatedAt: new Date().toISOString(),
  };
}
