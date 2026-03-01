import { redirect } from 'next/navigation';
import Link from 'next/link';
import { Plus } from 'lucide-react';
import { createSupabaseServer } from '@/lib/supabase';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Dashboard',
  description: 'View your compliance reports, usage statistics, and subscription details.',
};

// ── Types ─────────────────────────────────────────────────────────────────────

type RiskLevel   = 'low' | 'medium' | 'high' | 'critical';
type ReportStatus = 'ready' | 'generating';

interface Report {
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

// ── Demo fallback ─────────────────────────────────────────────────────────────

const DEMO_REPORTS: Report[] = [
  {
    id:           'demo-1',
    created_at:   '2026-02-28T00:00:00Z',
    company_name: 'Nova Post (Нова Пошта)',
    edrpou:       '32945678',
    risk_score:   22,
    risk_level:   'low',
    language:     'EN',
    status:       'ready',
    pdf_url:      null,
  },
  {
    id:           'demo-2',
    created_at:   '2026-02-27T00:00:00Z',
    company_name: 'DTEK Energy (ДТЕК Енерго)',
    edrpou:       '21560766',
    risk_score:   58,
    risk_level:   'medium',
    language:     'DE',
    status:       'ready',
    pdf_url:      null,
  },
  {
    id:           'demo-3',
    created_at:   '2026-02-25T00:00:00Z',
    company_name: 'Ukrnafta (Укрнафта)',
    edrpou:       '00032112',
    risk_score:   15,
    risk_level:   'low',
    language:     'EN',
    status:       'ready',
    pdf_url:      null,
  },
];

// ── Helpers ───────────────────────────────────────────────────────────────────

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-GB', {
    day:   '2-digit',
    month: 'short',
    year:  'numeric',
  });
}

function capitalize(str: string): string {
  if (!str) return 'Free';
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}

const RISK_BADGE: Record<RiskLevel, string> = {
  low:      'bg-green-100 text-green-800',
  medium:   'bg-yellow-100 text-yellow-800',
  high:     'bg-red-100 text-red-800',
  critical: 'bg-red-200 text-red-900',
};

// ── Page ──────────────────────────────────────────────────────────────────────

export default async function DashboardPage() {
  const supabase = await createSupabaseServer();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect('/login');

  // Parallel data fetches — Supabase results are untyped without generated DB
  // types, so each result is cast to the expected shape after the await.
  const [profileResult, subResult, reportsResult] = await Promise.all([
    supabase
      .from('profiles')
      .select('full_name')
      .eq('id', user.id)
      .single(),
    supabase
      .from('subscriptions')
      .select('plan, reports_limit, reports_used')
      .eq('user_id', user.id)
      .single(),
    supabase
      .from('reports')
      .select('id, created_at, edrpou, risk_score, risk_level, language, pdf_url, companies(name_en, name_uk)')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(10),
  ]);

  // Cast from untyped Supabase response (no generated types in this project)
  const profileData = profileResult.data  as { full_name: string }                                                  | null;
  const subData     = subResult.data      as { plan: string; reports_limit: number; reports_used: number } | null;

  // Display name fallback: profiles → user_metadata → email prefix → "User"
  const userName =
    profileData?.full_name?.trim()                                          ||
    (user.user_metadata?.full_name as string | undefined)?.trim()           ||
    user.email?.split('@')[0]                                               ||
    'User';

  const plan             = subData?.plan ?? 'free';
  const reportsRemaining = subData
    ? Math.max(0, subData.reports_limit - subData.reports_used)
    : 0;

  // Map DB rows → typed Report objects.  Each row is cast via `as` because
  // Supabase returns untyped JSON without a generated Database schema.
  const rawRows = (reportsResult.data as Record<string, unknown>[] | null) ?? [];

  const dbReports: Report[] = rawRows.map((r) => {
    const co = r.companies as { name_en: string | null; name_uk: string | null } | null;
    return {
      id:           r.id           as string,
      created_at:   r.created_at   as string,
      company_name: co?.name_en ?? co?.name_uk ?? (r.edrpou as string),
      edrpou:       r.edrpou       as string,
      risk_score:   (r.risk_score  as number | null) ?? 0,
      risk_level:   ((r.risk_level as string | null) ?? 'low') as RiskLevel,
      language:     ((r.language   as string | null) ?? 'en').toUpperCase(),
      status:       (r.pdf_url ? 'ready' : 'generating') as ReportStatus,
      pdf_url:      (r.pdf_url     as string | null) ?? null,
    };
  });

  const reports = dbReports.length > 0 ? dbReports : DEMO_REPORTS;
  const isDemo  = dbReports.length === 0;

  // ── Render ───────────────────────────────────────────────────────────────────

  return (
    <div className="space-y-6">

      {/* ── Welcome header ──────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Welcome back, {userName}
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Here&apos;s an overview of your compliance reports.
          </p>
        </div>
        <Link
          href="/search"
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg transition-colors shrink-0"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          New Report
        </Link>
      </div>

      {/* ── Stats cards ─────────────────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest">
            Reports Generated
          </p>
          <p className="mt-2 text-4xl font-bold text-gray-900">{reports.length}</p>
          {isDemo && (
            <p className="mt-1 text-xs text-gray-400">Demo data</p>
          )}
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest">
            Reports Remaining
          </p>
          <p className="mt-2 text-4xl font-bold text-blue-600">{reportsRemaining}</p>
          {subData && (
            <p className="mt-1 text-xs text-gray-400">
              of {subData.reports_limit} this month
            </p>
          )}
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest">
            Current Plan
          </p>
          <p className="mt-2 text-2xl font-bold text-gray-900">{capitalize(plan)}</p>
          <Link
            href="/pricing"
            className="mt-2 inline-block text-xs font-semibold text-blue-600 hover:text-blue-700 transition-colors"
          >
            Upgrade →
          </Link>
        </div>

      </div>

      {/* ── Recent reports table ────────────────────────────── */}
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
                {['Date', 'Company', 'EDRPOU', 'Language', 'Risk Score', 'Status', ''].map(h => (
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
              {reports.map(r => (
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
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${RISK_BADGE[r.risk_level]}`}
                    >
                      {r.risk_score}/100 — {r.risk_level}
                    </span>
                  </td>

                  <td className="px-6 py-4">
                    {r.status === 'ready' ? (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-green-100 text-green-800">
                        ready
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-yellow-100 text-yellow-800">
                        generating
                      </span>
                    )}
                  </td>

                  <td className="px-6 py-4 text-right">
                    {r.status === 'ready' && r.pdf_url && (
                      <a
                        href={r.pdf_url}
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

      {/* ── Subscription card ────────────────────────────────── */}
      <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-100 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-blue-400 uppercase tracking-widest mb-1">
            Subscription
          </p>
          <p className="text-lg font-bold text-gray-900">{capitalize(plan)} Plan</p>
          {subData ? (
            <p className="text-sm text-gray-600">
              {subData.reports_used} of {subData.reports_limit} reports used this month
            </p>
          ) : (
            <p className="text-sm text-gray-600">Manage your subscription and billing.</p>
          )}
        </div>
        <Link
          href="/pricing"
          className="inline-flex items-center justify-center px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg transition-colors shrink-0"
        >
          {plan === 'free' ? 'View Plans' : 'Manage Subscription'}
        </Link>
      </div>

    </div>
  );
}
