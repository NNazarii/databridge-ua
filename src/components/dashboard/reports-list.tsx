'use client';

import { useEffect, useState, useCallback } from 'react';
import { createSupabaseBrowserClient } from '@/lib/supabase-browser';

// ── Types ──────────────────────────────────────────────────────

type RiskLevel    = 'low' | 'medium' | 'high' | 'critical';
type ReportStatus = 'generating' | 'ready' | 'failed';

export interface ReportRow {
  id:           string;
  created_at:   string;
  company_name: string;
  edrpou:       string;
  risk_score:   number;
  risk_level:   RiskLevel;
  language:     string;
  status:       ReportStatus;
  pdf_url:      string | null;
}

interface Props {
  initialReports:   ReportRow[];
  reportsRemaining: number;
  isDemo:           boolean;
}

// ── Helpers ────────────────────────────────────────────────────

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-GB', {
    day:   '2-digit',
    month: 'short',
    year:  'numeric',
  });
}

const RISK_BADGE: Record<RiskLevel, string> = {
  low:      'bg-green-100 text-green-800',
  medium:   'bg-yellow-100 text-yellow-800',
  high:     'bg-red-100 text-red-800',
  critical: 'bg-red-200 text-red-900',
};

// ── Component ──────────────────────────────────────────────────

export function ReportsList({ initialReports, isDemo }: Props) {
  const [reports, setReports] = useState<ReportRow[]>(initialReports);

  const hasGenerating = reports.some((r) => r.status === 'generating');

  const fetchReports = useCallback(async () => {
    const supabase = createSupabaseBrowserClient();
    const { data, error } = await supabase
      .from('reports')
      .select('id, created_at, edrpou, company_name, risk_score, risk_level, language, status, pdf_url')
      .order('created_at', { ascending: false })
      .limit(10);

    if (!error && data) {
      setReports(
        (data as Record<string, unknown>[]).map((r) => ({
          id:           r.id           as string,
          created_at:   r.created_at   as string,
          company_name: (r.company_name as string | null) ?? (r.edrpou as string),
          edrpou:       r.edrpou       as string,
          risk_score:   (r.risk_score  as number | null) ?? 0,
          risk_level:   ((r.risk_level as string | null) ?? 'low') as RiskLevel,
          language:     ((r.language   as string | null) ?? 'en').toUpperCase(),
          status:       (r.status      as ReportStatus | null) ?? 'generating',
          pdf_url:      (r.pdf_url     as string | null) ?? null,
        })),
      );
    }
  }, []);

  // Poll every 5 s while any report is still generating
  useEffect(() => {
    if (!hasGenerating) return;
    const interval = setInterval(fetchReports, 5000);
    return () => clearInterval(interval);
  }, [hasGenerating, fetchReports]);

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-200">
        <h2 className="text-base font-semibold text-gray-900">Recent Reports</h2>
        {isDemo && (
          <p className="mt-0.5 text-xs text-gray-400">
            Sample data — run your first search to generate a real report.
          </p>
        )}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200">
              {['Date', 'Company', 'EDRPOU', 'Language', 'Risk Score', 'Status', ''].map((h) => (
                <th
                  key={h}
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {reports.map((r) => (
              <tr key={r.id} className="hover:bg-gray-50 transition-colors">

                <td className="px-6 py-4 text-gray-500 whitespace-nowrap">
                  {formatDate(r.created_at)}
                </td>

                <td className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap">
                  {r.company_name}
                </td>

                <td className="px-6 py-4 font-mono text-xs text-gray-500">
                  {r.edrpou}
                </td>

                <td className="px-6 py-4 text-gray-500 uppercase">
                  {r.language}
                </td>

                <td className="px-6 py-4">
                  {r.status === 'ready' ? (
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${RISK_BADGE[r.risk_level]}`}
                    >
                      {r.risk_score}/100 — {r.risk_level}
                    </span>
                  ) : (
                    <span className="text-xs text-gray-400">—</span>
                  )}
                </td>

                <td className="px-6 py-4">
                  {r.status === 'ready' && (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-green-100 text-green-800">
                      ready
                    </span>
                  )}
                  {r.status === 'generating' && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-yellow-100 text-yellow-800">
                      <span className="animate-pulse">●</span>
                      generating
                    </span>
                  )}
                  {r.status === 'failed' && (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-100 text-red-700">
                      failed
                    </span>
                  )}
                </td>

                <td className="px-6 py-4 text-right">
                  {r.status === 'ready' && (
                    <a
                      href={`/api/reports/download/${r.id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Download PDF for ${r.company_name}`}
                      className="text-xs font-medium text-blue-600 hover:text-blue-700 whitespace-nowrap transition-colors"
                    >
                      Download PDF
                    </a>
                  )}
                </td>

              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
