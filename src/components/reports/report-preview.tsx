'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { AlertTriangle, ChevronDown, Loader2, CheckCircle } from 'lucide-react';
import { PaddleCheckoutButton } from '@/components/paddle-checkout';
import { getRiskHex, getRiskColor, getRiskBgColor } from '@/lib/utils';
import { useLocalization } from '@/hooks/use-localization';
import { createSupabaseBrowserClient } from '@/lib/supabase-browser';
import type { CompanyData, RiskScore, RiskLevel } from '@/types';
import { useTranslations } from 'next-intl';

interface ReportPreviewProps { edrpou: string }
interface Payload { company: CompanyData; riskScore: RiskScore }
interface UserProfile { userId: string; email: string; reportsRemaining: number; defaultReportLanguage: string }

// ── Gauge SVG ────────────────────────────────────────────────
function RiskGauge({ score, level }: { score: number; level: RiskLevel }) {
  const r = 54;
  const cx = 64;
  const cy = 64;
  const circumference = Math.PI * r; // half-circle arc
  const offset = circumference * (1 - score / 100);
  const hex = getRiskHex(level);

  return (
    <div className="flex flex-col items-center gap-1">
      <svg width="128" height="72" viewBox="0 0 128 80" aria-label={`Risk score ${score}`}>
        {/* Track */}
        <path
          d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
          fill="none" stroke="#e2e8f0" strokeWidth="10" strokeLinecap="round"
        />
        {/* Fill */}
        <path
          d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
          fill="none"
          stroke={hex}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={`${circumference}`}
          strokeDashoffset={`${offset}`}
          style={{ transition: 'stroke-dashoffset 0.6s ease' }}
        />
        <text x={cx} y={cy - 4} textAnchor="middle" className="font-display" fontSize="22" fontWeight="700" fill={hex}>
          {score}
        </text>
        <text x={cx} y={cy + 13} textAnchor="middle" fontSize="9" fill="#94a3b8">
          / 100
        </text>
      </svg>
      <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ring-1 ring-inset ${getRiskBgColor(level)}`}>
        {level.charAt(0).toUpperCase() + level.slice(1)}
      </span>
    </div>
  );
}

// ── Collapsible section ───────────────────────────────────────
function Section({ title, badge, children }: { title: string; badge?: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(true);
  return (
    <div className="border border-surface-200 rounded-xl overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen(v => !v)}
        className="w-full flex items-center justify-between px-4 py-3 bg-surface-50 hover:bg-surface-100 transition-colors"
      >
        <span className="flex items-center gap-2 text-sm font-semibold text-surface-800">
          {title}
          {badge && (
            <span className="badge-danger">{badge}</span>
          )}
        </span>
        <ChevronDown className={`w-4 h-4 text-surface-400 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>
      {open && <div className="px-4 py-3 space-y-2">{children}</div>}
    </div>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex justify-between items-start gap-4 text-sm">
      <span className="text-surface-500 shrink-0">{label}</span>
      <span className="text-surface-800 text-right">{value}</span>
    </div>
  );
}

// ── Main component ───────────────────────────────────────────
export default function ReportPreview({ edrpou }: ReportPreviewProps) {
  const t = useTranslations('company');
  const tCommon = useTranslations('common');
  const router = useRouter();
  const { formatDate, formatUAH, formatNumber } = useLocalization();
  const [data, setData] = useState<Payload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lang, setLang] = useState<'en' | 'uk' | 'pl' | 'de'>('en');

  // User profile — null while loading, undefined once confirmed unauthenticated
  const [userProfile, setUserProfile] = useState<UserProfile | null | undefined>(null);
  const [generating, setGenerating] = useState(false);
  const [generated, setGenerated] = useState(false);
  const [generateError, setGenerateError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    setData(null);
    fetch(`/api/companies/${edrpou}`)
      .then(r => r.json())
      .then(json => {
        if (json.success) setData(json.data as Payload);
        else setError(json.error ?? 'Failed to load');
      })
      .catch(() => setError('Network error'))
      .finally(() => setLoading(false));
  }, [edrpou]);

  // Fetch auth user + profile credits + default report language
  useEffect(() => {
    const supabase = createSupabaseBrowserClient();
    supabase.auth.getUser().then(async ({ data: { user } }) => {
      if (!user) { setUserProfile(undefined); return; }
      const { data: profile } = await supabase
        .from('profiles')
        .select('reports_remaining, default_report_language')
        .eq('id', user.id)
        .single<{ reports_remaining: number; default_report_language: string }>();
      const defaultLang = profile?.default_report_language;
      if (defaultLang && ['en', 'uk', 'pl', 'de'].includes(defaultLang)) {
        setLang(defaultLang as 'en' | 'uk' | 'pl' | 'de');
      }
      setUserProfile({
        userId: user.id,
        email: user.email ?? '',
        reportsRemaining: profile?.reports_remaining ?? 0,
        defaultReportLanguage: defaultLang ?? 'en',
      });
    });
  }, []);

  async function handleGenerateWithCredit() {
    setGenerating(true);
    setGenerateError(null);
    try {
      const res = await fetch('/api/reports/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ edrpou, language: lang }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setGenerateError(json.error ?? 'Failed to start report generation');
      } else {
        setGenerated(true);
        setTimeout(() => router.push('/dashboard'), 2000);
      }
    } catch {
      setGenerateError('Network error. Please try again.');
    } finally {
      setGenerating(false);
    }
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 h-64 text-surface-400">
        <Loader2 className="w-8 h-8 animate-spin" />
        <p className="text-sm">{tCommon('loading')}</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 h-64 text-surface-400">
        <AlertTriangle className="w-8 h-8 text-warning" />
        <p className="text-sm">{error ?? t('notFound')}</p>
      </div>
    );
  }

  const { company: c, riskScore: rs } = data;
  const latest = c.financials[0];
  const hasSanctions = c.sanctions.length > 0;
  const openCases = c.courtCases.filter(cc => cc.status !== 'closed');

  return (
    <div className="flex flex-col gap-5">

      {/* Header card */}
      <div className="bg-white rounded-2xl border border-surface-200 p-5">
        <div className="flex flex-col sm:flex-row gap-5 items-start">
          <div className="flex-1 min-w-0">
            <p className="text-xs text-surface-400 font-mono mb-1">{t('edrpou')} {c.edrpou}</p>
            <h2 className="font-display text-xl font-bold text-surface-900 leading-snug mb-0.5">
              {c.nameEn}
            </h2>
            <p className="text-sm text-surface-500 mb-3">{c.name}</p>
            <div className="flex flex-wrap gap-3 text-xs text-surface-500">
              <span>{t('registered')}: {formatDate(c.registrationDate)}</span>
              <span className="text-surface-300">·</span>
              <span className="truncate max-w-[220px]">{c.address}</span>
            </div>
          </div>
          <RiskGauge score={rs.overall} level={rs.level} />
        </div>

        {/* Risk factor bars */}
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-5 gap-2">
          {rs.factors.map(f => (
            <div key={f.name} className="flex flex-col gap-1">
              <div className="flex justify-between text-[10px] text-surface-400">
                <span className="truncate">{f.name}</span>
                <span className={getRiskColor(f.score < 25 ? 'low' : f.score < 50 ? 'medium' : f.score < 75 ? 'high' : 'critical')}>
                  {f.score}
                </span>
              </div>
              <div className="h-1.5 bg-surface-100 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${f.score}%`, backgroundColor: getRiskHex(f.score < 25 ? 'low' : f.score < 50 ? 'medium' : f.score < 75 ? 'high' : 'critical') }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Sanctions warning */}
      {hasSanctions && (
        <div className="flex items-start gap-3 bg-danger-bg border border-danger/20 rounded-xl px-4 py-3">
          <AlertTriangle className="w-4 h-4 text-danger shrink-0 mt-0.5" aria-hidden="true" />
          <div className="text-sm">
            <span className="font-semibold text-danger">{t('sanctionsMatch')}</span>
            <span className="text-danger/80"> — {c.sanctions[0]?.matchType} match on {c.sanctions[0]?.list.replace('_', ' ')}</span>
          </div>
        </div>
      )}

      {/* Collapsible sections */}
      <Section title={t('ownership')}>
        {c.beneficialOwners.map(o => (
          <Row key={o.name} label={o.name} value={
            <span className="flex items-center gap-1.5">
              {o.ownershipPercent}% · {o.country}
              {o.isPep && <span className="badge-warning">PEP</span>}
            </span>
          } />
        ))}
      </Section>

      <Section title={t('financials')} >
        {latest ? (
          <>
            <Row label={`${t('revenue')} (2023)`} value={formatUAH(latest.revenue)} />
            <Row label={t('netProfit')} value={
              <span className={latest.profit < 0 ? 'text-danger' : 'text-success'}>
                {formatUAH(latest.profit)}
              </span>
            } />
            <Row label={t('totalAssets')} value={formatUAH(latest.assets)} />
            {latest.employees && <Row label={t('employees')} value={formatNumber(latest.employees)} />}
          </>
        ) : <p className="text-sm text-surface-400">{t('noFinancialData')}</p>}
      </Section>

      <Section title={t('legal')} badge={openCases.length > 0 ? `${openCases.length} ${t('open')}` : undefined}>
        {c.courtCases.length === 0
          ? <p className="text-sm text-surface-400">{t('noCourtCases')}</p>
          : c.courtCases.map(cc => (
            <div key={cc.id} className="text-sm">
              <div className="flex items-center gap-2 mb-0.5">
                <span className={`badge-${cc.status === 'open' ? 'danger' : cc.status === 'appeal' ? 'warning' : 'success'}`}>
                  {cc.status}
                </span>
                <span className="text-surface-500 text-xs">{formatDate(cc.date)} · {cc.type}</span>
              </div>
              <p className="text-surface-600 text-xs leading-relaxed">{cc.description}</p>
            </div>
          ))
        }
      </Section>

      {/* CTA */}
      <div className="bg-gradient-to-br from-brand-800 to-brand-950 rounded-2xl p-5 text-center">
        <p className="text-brand-200 text-sm mb-1">{t('fullReport')}</p>

        {/* Price / credit balance line */}
        {userProfile && userProfile.reportsRemaining > 0 ? (
          <p className="text-white font-display text-2xl font-bold mb-0.5">
            {userProfile.reportsRemaining}
            <span className="text-brand-300 text-sm font-normal ml-1.5">
              {t('creditsAvailable')}
            </span>
          </p>
        ) : (
          <p className="text-white font-display text-2xl font-bold mb-0.5">
            €29 <span className="text-brand-300 text-sm font-normal">{t('oneTime')}</span>
          </p>
        )}
        <p className="text-brand-300 text-xs mb-4">EN / UK / PL / DE · {t('deliveredIn')}</p>

        {/* Language selector */}
        <div className="flex justify-center gap-2 mb-4">
          {(['en', 'uk', 'pl', 'de'] as const).map(l => (
            <button
              key={l}
              type="button"
              onClick={() => setLang(l)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                lang === l ? 'bg-white text-brand-700' : 'bg-brand-700/50 text-brand-200 hover:bg-brand-700'
              }`}
            >
              {l.toUpperCase()}
            </button>
          ))}
        </div>

        {/* Success state */}
        {generated ? (
          <div className="flex items-center justify-center gap-2 bg-white/10 text-white rounded-xl px-6 py-3 text-sm font-semibold">
            <CheckCircle className="w-4 h-4 text-green-400" aria-hidden="true" />
            {t('reportQueued')}
          </div>

        ) : userProfile === null ? (
          /* Still resolving auth — show disabled placeholder */
          <button disabled className="inline-flex items-center justify-center gap-2 bg-white/60 text-brand-700 font-semibold text-sm px-6 py-3 rounded-xl w-full cursor-not-allowed">
            <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            {tCommon('loading')}
          </button>

        ) : userProfile && userProfile.reportsRemaining > 0 ? (
          /* Mode A — logged in, has credits */
          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={handleGenerateWithCredit}
              disabled={generating}
              className="inline-flex items-center justify-center gap-2 bg-white text-brand-700 hover:bg-brand-50 disabled:opacity-60 disabled:cursor-not-allowed font-semibold text-sm px-6 py-3 rounded-xl transition-colors w-full"
            >
              {generating
                ? <><Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" /> {t('generateReport')}…</>
                : `${t('generateReport')} (${t('useCredit')})`}
            </button>
            {generateError && <p className="text-red-300 text-xs">{generateError}</p>}
          </div>

        ) : userProfile ? (
          /* Mode B — logged in, 0 credits */
          <div className="flex flex-col gap-2">
            <PaddleCheckoutButton
              priceId={process.env.NEXT_PUBLIC_PADDLE_PRICE_SINGLE_REPORT ?? ''}
              label={t('buyReport')}
              customData={{ edrpou: c.edrpou, language: lang, userId: userProfile.userId }}
              userEmail={userProfile.email}
              className="inline-flex items-center justify-center gap-2 bg-white text-brand-700 hover:bg-brand-50 disabled:opacity-60 disabled:cursor-not-allowed font-semibold text-sm px-6 py-3 rounded-xl transition-colors w-full"
            />
            <Link
              href="/pricing"
              className="text-brand-300 hover:text-white text-xs text-center transition-colors"
            >
              {t('subscribeMore')}
            </Link>
          </div>

        ) : (
          /* Mode C — guest (not logged in) */
          <div className="flex flex-col gap-2">
            <PaddleCheckoutButton
              priceId={process.env.NEXT_PUBLIC_PADDLE_PRICE_SINGLE_REPORT ?? ''}
              label={t('buyReport')}
              customData={{ edrpou: c.edrpou, language: lang }}
              className="inline-flex items-center justify-center gap-2 bg-white text-brand-700 hover:bg-brand-50 disabled:opacity-60 disabled:cursor-not-allowed font-semibold text-sm px-6 py-3 rounded-xl transition-colors w-full"
            />
            <p className="text-brand-400 text-xs">
              {t('reportDelivered')}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
