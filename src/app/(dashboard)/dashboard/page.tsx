import { redirect } from 'next/navigation';
import Link from 'next/link';
import { Plus } from 'lucide-react';
import { createSupabaseServer } from '@/lib/supabase';
import { ReportsList, type ReportRow } from '@/components/dashboard/reports-list';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

export const metadata: Metadata = {
  title: 'Dashboard',
  description: 'View your compliance reports, usage statistics, and subscription details.',
};

// ── Demo fallback ─────────────────────────────────────────────────────────────

const DEMO_REPORTS: ReportRow[] = [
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

function capitalize(str: string): string {
  if (!str) return 'Free';
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default async function DashboardPage() {
  const t = await getTranslations('dashboard');
  const supabase = await createSupabaseServer();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect('/login');

  const [profileResult, reportsResult] = await Promise.all([
    supabase
      .from('profiles')
      .select('full_name, plan, reports_remaining')
      .eq('id', user.id)
      .single(),
    supabase
      .from('reports')
      .select('id, created_at, edrpou, company_name, risk_score, risk_level, language, status, pdf_url')
      .or(`user_id.eq.${user.id},customer_email.eq.${user.email ?? ''}`)
      .order('created_at', { ascending: false })
      .limit(10),
  ]);

  const profileData = profileResult.data as {
    full_name:         string;
    plan:              string;
    reports_remaining: number;
  } | null;

  // Display name fallback: profiles → user_metadata → email prefix → "User"
  const userName =
    profileData?.full_name?.trim()                                        ||
    (user.user_metadata?.full_name as string | undefined)?.trim()         ||
    user.email?.split('@')[0]                                             ||
    'User';

  const plan             = profileData?.plan ?? 'free';
  const reportsRemaining = profileData?.reports_remaining ?? 0;

  // Map DB rows → typed ReportRow objects
  const rawRows = (reportsResult.data as Record<string, unknown>[] | null) ?? [];

  const dbReports: ReportRow[] = rawRows.map((r) => ({
    id:           r.id           as string,
    created_at:   r.created_at   as string,
    company_name: (r.company_name as string | null) ?? (r.edrpou as string),
    edrpou:       r.edrpou       as string,
    risk_score:   (r.risk_score  as number | null) ?? 0,
    risk_level:   ((r.risk_level as string | null) ?? 'low') as ReportRow['risk_level'],
    language:     ((r.language   as string | null) ?? 'en').toUpperCase(),
    status:       ((r.status     as string | null) ?? 'generating') as ReportRow['status'],
    pdf_url:      (r.pdf_url     as string | null) ?? null,
  }));

  const reports = dbReports.length > 0 ? dbReports : DEMO_REPORTS;
  const isDemo  = dbReports.length === 0;

  // ── Render ───────────────────────────────────────────────────────────────────

  return (
    <div className="space-y-6">

      {/* ── Welcome header ──────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {t('welcome', { name: userName })}
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            {t('overview')}
          </p>
        </div>
        <Link
          href="/search"
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg transition-colors shrink-0"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          {t('newReport')}
        </Link>
      </div>

      {/* ── Stats cards ─────────────────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest">
            {t('reportsGenerated')}
          </p>
          <p className="mt-2 text-4xl font-bold text-gray-900">
            {dbReports.length}
          </p>
          {isDemo && (
            <p className="mt-1 text-xs text-gray-400">{t('noReportsYet')}</p>
          )}
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest">
            {t('reportsRemaining')}
          </p>
          <p className="mt-2 text-4xl font-bold text-blue-600">{reportsRemaining}</p>
          <p className="mt-1 text-xs text-gray-400">{t('onPlan', { plan: capitalize(plan) })}</p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest">
            {t('currentPlan')}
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

      {/* ── Recent reports table (client component with polling) ── */}
      <ReportsList
        initialReports={reports}
        reportsRemaining={reportsRemaining}
        isDemo={isDemo}
      />

      {/* ── Subscription card ────────────────────────────────── */}
      <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-100 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-blue-400 uppercase tracking-widest mb-1">
            {t('subscription')}
          </p>
          <p className="text-lg font-bold text-gray-900">{capitalize(plan)} Plan</p>
          <p className="text-sm text-gray-600">
            {reportsRemaining} report{reportsRemaining === 1 ? '' : 's'} remaining on this plan.
          </p>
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
