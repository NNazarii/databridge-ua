'use client';

import { useState, useMemo, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Search, Plus, ChevronUp, ChevronDown, ChevronsUpDown,
  CheckCircle, Loader2, XCircle, Download, RefreshCw,
  FileSearch, Filter, X,
} from 'lucide-react';
import { useTranslations } from 'next-intl';

// ── Types ──────────────────────────────────────────────────────────────────────

export interface Report {
  id:             string;
  user_id:        string | null;
  edrpou:         string;
  company_name:   string;
  language:       string;
  status:         'generating' | 'ready' | 'failed';
  risk_score:     number | null;
  risk_level:     string | null;
  pdf_url:        string | null;
  customer_email: string | null;
  created_at:     string;
  completed_at:   string | null;
}

type SortCol = 'created_at' | 'company_name' | 'risk_score';
type SortDir = 'asc' | 'desc';

interface Props { reports: Report[]; userEmail: string }

// ── Constants ──────────────────────────────────────────────────────────────────

const PAGE_SIZE = 20;

const RISK_BADGE: Record<string, string> = {
  low:      'bg-green-100 text-green-800',
  medium:   'bg-yellow-100 text-yellow-800',
  high:     'bg-orange-100 text-orange-800',
  critical: 'bg-red-100 text-red-800',
};

// ── Helpers ────────────────────────────────────────────────────────────────────

function fmt(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('en-GB', {
    day: '2-digit', month: 'short', year: 'numeric',
  });
}

// ── Sub-components ─────────────────────────────────────────────────────────────

function SortIcon({ col, sortCol, sortDir }: { col: SortCol; sortCol: SortCol; sortDir: SortDir }) {
  if (sortCol !== col) return <ChevronsUpDown className="w-3.5 h-3.5 text-gray-300" aria-hidden />;
  return sortDir === 'asc'
    ? <ChevronUp   className="w-3.5 h-3.5 text-blue-600" aria-hidden />
    : <ChevronDown className="w-3.5 h-3.5 text-blue-600" aria-hidden />;
}

function StatusBadge({ status }: { status: Report['status'] }) {
  const t = useTranslations('dashboard');
  if (status === 'ready') return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-green-100 text-green-800">
      <CheckCircle className="w-3 h-3" aria-hidden /> {t('ready')}
    </span>
  );
  if (status === 'generating') return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-yellow-100 text-yellow-800">
      <Loader2 className="w-3 h-3 animate-spin" aria-hidden /> {t('generating')}
    </span>
  );
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-red-100 text-red-800">
      <XCircle className="w-3 h-3" aria-hidden /> {t('failed')}
    </span>
  );
}

function LangBadge({ lang }: { lang: string }) {
  return (
    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-gray-100 text-gray-700 uppercase tracking-wider">
      {lang}
    </span>
  );
}

// ── Page numbers helper ────────────────────────────────────────────────────────

function pageRange(current: number, total: number): (number | '…')[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i);
  const pages: (number | '…')[] = [0];
  if (current > 2)  pages.push('…');
  for (let p = Math.max(1, current - 1); p <= Math.min(total - 2, current + 1); p++) pages.push(p);
  if (current < total - 3) pages.push('…');
  pages.push(total - 1);
  return pages;
}

// ── Main component ─────────────────────────────────────────────────────────────

export default function ReportsPageClient({ reports: initialReports }: Props) {
  const router = useRouter();
  const t = useTranslations('reports');
  const tDash = useTranslations('dashboard');
  const tCommon = useTranslations('common');

  // ── Filter / sort / page state ─────────────────────────────────────────────
  const [query,        setQuery]        = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [langFilter,   setLangFilter]   = useState('');
  const [dateRange,    setDateRange]    = useState('');
  const [sortCol,      setSortCol]      = useState<SortCol>('created_at');
  const [sortDir,      setSortDir]      = useState<SortDir>('desc');
  const [page,         setPage]         = useState(0);
  const [retrying,     setRetrying]     = useState<Record<string, boolean>>({});

  // Use server-fetched data; router.refresh() re-renders with updated props
  const reports = initialReports;

  // Poll while any report is generating
  const hasGenerating = reports.some(r => r.status === 'generating');
  useEffect(() => {
    if (!hasGenerating) return;
    const id = setInterval(() => router.refresh(), 5000);
    return () => clearInterval(id);
  }, [hasGenerating, router]);

  // Reset page when filters change
  useEffect(() => { setPage(0); }, [query, statusFilter, langFilter, dateRange]);

  // ── Derived data ───────────────────────────────────────────────────────────
  const filtered = useMemo(() => {
    let result = [...reports];

    if (query.trim()) {
      const q = query.toLowerCase();
      result = result.filter(r =>
        r.company_name.toLowerCase().includes(q) || r.edrpou.includes(q),
      );
    }
    if (statusFilter) result = result.filter(r => r.status === statusFilter);
    if (langFilter)   result = result.filter(r => r.language === langFilter);
    if (dateRange) {
      const cutoff = new Date();
      cutoff.setDate(cutoff.getDate() - parseInt(dateRange));
      result = result.filter(r => new Date(r.created_at) >= cutoff);
    }

    result.sort((a, b) => {
      const av = sortCol === 'company_name' ? a.company_name
               : sortCol === 'risk_score'   ? (a.risk_score ?? -1)
               : a.created_at;
      const bv = sortCol === 'company_name' ? b.company_name
               : sortCol === 'risk_score'   ? (b.risk_score ?? -1)
               : b.created_at;
      if (av < bv) return sortDir === 'asc' ? -1 : 1;
      if (av > bv) return sortDir === 'asc' ? 1  : -1;
      return 0;
    });

    return result;
  }, [reports, query, statusFilter, langFilter, dateRange, sortCol, sortDir]);

  const totalPages  = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated   = filtered.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);
  const filtersOn   = !!(query || statusFilter || langFilter || dateRange);

  // ── Actions ────────────────────────────────────────────────────────────────
  function toggleSort(col: SortCol) {
    if (sortCol === col) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortCol(col); setSortDir('desc'); }
  }

  function clearFilters() {
    setQuery(''); setStatusFilter(''); setLangFilter(''); setDateRange('');
  }

  const handleRetry = useCallback(async (r: Report) => {
    setRetrying(prev => ({ ...prev, [r.id]: true }));
    try {
      await fetch('/api/reports/generate', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ edrpou: r.edrpou, language: r.language }),
      });
      router.refresh();
    } finally {
      setRetrying(prev => ({ ...prev, [r.id]: false }));
    }
  }, [router]);

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{t('title')}</h1>
          <p className="mt-1 text-sm text-gray-500">{t('subtitle')}</p>
        </div>
        <Link
          href="/search"
          className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl transition-colors shrink-0"
        >
          <Plus className="w-4 h-4" aria-hidden />
          {tDash('newReport')}
        </Link>
      </div>

      {/* Filters */}
      <div className="bg-white border border-gray-200 rounded-xl p-4">
        <div className="flex flex-wrap gap-3 items-center">
          {/* Search */}
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" aria-hidden />
            <input
              type="search"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder={t('searchPlaceholder')}
              className="w-full pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 transition-all placeholder:text-gray-400"
            />
          </div>

          {/* Status */}
          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            className="py-2 pl-3 pr-8 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 bg-white text-gray-700 transition-all"
          >
            <option value="">{t('allStatuses')}</option>
            <option value="ready">{tDash('ready')}</option>
            <option value="generating">{tDash('generating')}</option>
            <option value="failed">{tDash('failed')}</option>
          </select>

          {/* Language */}
          <select
            value={langFilter}
            onChange={e => setLangFilter(e.target.value)}
            className="py-2 pl-3 pr-8 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 bg-white text-gray-700 transition-all"
          >
            <option value="">{t('allLanguages')}</option>
            <option value="en">EN</option>
            <option value="pl">PL</option>
            <option value="de">DE</option>
          </select>

          {/* Date range */}
          <select
            value={dateRange}
            onChange={e => setDateRange(e.target.value)}
            className="py-2 pl-3 pr-8 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 bg-white text-gray-700 transition-all"
          >
            <option value="">{t('allTime')}</option>
            <option value="7">{t('last7days')}</option>
            <option value="30">{t('last30days')}</option>
            <option value="90">{t('last90days')}</option>
          </select>

          {/* Clear filters */}
          {filtersOn && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-900 transition-colors"
            >
              <X className="w-3.5 h-3.5" aria-hidden />
              {t('clearFilters')}
            </button>
          )}
        </div>

        {/* Result count */}
        {filtersOn && (
          <p className="mt-2.5 text-xs text-gray-400 flex items-center gap-1.5">
            <Filter className="w-3 h-3" aria-hidden />
            {t('filterCount', { filtered: filtered.length, total: reports.length })}
          </p>
        )}
      </div>

      {/* Empty state — no reports at all */}
      {reports.length === 0 && (
        <div className="bg-white border border-gray-200 rounded-xl py-20 text-center">
          <FileSearch className="w-12 h-12 text-gray-300 mx-auto mb-4" strokeWidth={1.5} aria-hidden />
          <h3 className="text-base font-semibold text-gray-900 mb-1">{t('noReports')}</h3>
          <p className="text-sm text-gray-500 mb-6 max-w-xs mx-auto">
            {t('noReportsDescription')}
          </p>
          <Link
            href="/search"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl transition-colors"
          >
            {t('searchCompanies')}
          </Link>
        </div>
      )}

      {/* Empty state — filters active, no matches */}
      {reports.length > 0 && filtered.length === 0 && (
        <div className="bg-white border border-gray-200 rounded-xl py-14 text-center">
          <Filter className="w-10 h-10 text-gray-300 mx-auto mb-3" strokeWidth={1.5} aria-hidden />
          <h3 className="text-base font-semibold text-gray-900 mb-1">{t('noMatches')}</h3>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-3 text-sm text-blue-600 hover:text-blue-700 font-medium transition-colors"
          >
            {t('clearFilters')}
          </button>
        </div>
      )}

      {/* Desktop table */}
      {paginated.length > 0 && (
        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden hidden md:block">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">

                  {/* Sortable: Date */}
                  <th scope="col" className="px-6 py-3 text-left">
                    <button
                      type="button"
                      onClick={() => toggleSort('created_at')}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-gray-500 uppercase tracking-wider hover:text-gray-900 transition-colors"
                    >
                      {tDash('date')} <SortIcon col="created_at" sortCol={sortCol} sortDir={sortDir} />
                    </button>
                  </th>

                  {/* Sortable: Company */}
                  <th scope="col" className="px-6 py-3 text-left">
                    <button
                      type="button"
                      onClick={() => toggleSort('company_name')}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-gray-500 uppercase tracking-wider hover:text-gray-900 transition-colors"
                    >
                      {tDash('company')} <SortIcon col="company_name" sortCol={sortCol} sortDir={sortDir} />
                    </button>
                  </th>

                  <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">{tDash('edrpou')}</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">{tDash('language')}</th>

                  {/* Sortable: Risk Score */}
                  <th scope="col" className="px-6 py-3 text-left">
                    <button
                      type="button"
                      onClick={() => toggleSort('risk_score')}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-gray-500 uppercase tracking-wider hover:text-gray-900 transition-colors"
                    >
                      {tDash('riskScore')} <SortIcon col="risk_score" sortCol={sortCol} sortDir={sortDir} />
                    </button>
                  </th>

                  <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">{tDash('statusLabel')}</th>
                  <th scope="col" className="px-6 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">{tDash('actions')}</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {paginated.map((r, i) => (
                  <tr
                    key={r.id}
                    className={`hover:bg-gray-50 transition-colors ${i % 2 === 1 ? 'bg-gray-50/40' : ''}`}
                  >
                    <td className="px-6 py-4 text-gray-500 whitespace-nowrap text-xs">{fmt(r.created_at)}</td>

                    <td className="px-6 py-4">
                      <span className="font-medium text-gray-900 block truncate max-w-[180px]" title={r.company_name}>
                        {r.company_name}
                      </span>
                    </td>

                    <td className="px-6 py-4 font-mono text-xs text-gray-500">{r.edrpou}</td>

                    <td className="px-6 py-4"><LangBadge lang={r.language} /></td>

                    <td className="px-6 py-4">
                      {r.status === 'ready' && r.risk_score !== null ? (
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${RISK_BADGE[r.risk_level ?? 'low'] ?? RISK_BADGE.low}`}>
                          {r.risk_score}/100 — {r.risk_level}
                        </span>
                      ) : (
                        <span className="text-xs text-gray-300">—</span>
                      )}
                    </td>

                    <td className="px-6 py-4"><StatusBadge status={r.status} /></td>

                    <td className="px-6 py-4 text-right whitespace-nowrap">
                      {r.status === 'ready' && (
                        <a
                          href={`/api/reports/download/${r.id}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 hover:text-blue-700 transition-colors"
                        >
                          <Download className="w-3.5 h-3.5" aria-hidden />
                          {tDash('downloadPdf')}
                        </a>
                      )}
                      {r.status === 'generating' && (
                        <span className="text-xs text-gray-400">{tDash('processing')}</span>
                      )}
                      {r.status === 'failed' && (
                        <button
                          type="button"
                          onClick={() => handleRetry(r)}
                          disabled={retrying[r.id]}
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-orange-600 hover:text-orange-700 disabled:opacity-50 transition-colors"
                        >
                          <RefreshCw className={`w-3.5 h-3.5 ${retrying[r.id] ? 'animate-spin' : ''}`} aria-hidden />
                          {retrying[r.id] ? t('retrying') : tCommon('retry')}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Mobile card list */}
      {paginated.length > 0 && (
        <div className="flex flex-col gap-3 md:hidden">
          {paginated.map(r => (
            <div key={r.id} className="bg-white border border-gray-200 rounded-xl p-4">
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="min-w-0">
                  <p className="font-semibold text-gray-900 truncate text-sm">{r.company_name}</p>
                  <p className="font-mono text-xs text-gray-400 mt-0.5">{r.edrpou}</p>
                </div>
                <StatusBadge status={r.status} />
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs text-gray-500">
                <span>{fmt(r.created_at)}</span>
                <span className="text-gray-200">·</span>
                <LangBadge lang={r.language} />
                {r.status === 'ready' && r.risk_score !== null && (
                  <>
                    <span className="text-gray-200">·</span>
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${RISK_BADGE[r.risk_level ?? 'low'] ?? RISK_BADGE.low}`}>
                      {r.risk_score}/100
                    </span>
                  </>
                )}
              </div>

              {r.status === 'ready' && (
                <a
                  href={`/api/reports/download/${r.id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 hover:text-blue-700 transition-colors"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden />
                  {tDash('downloadPdf')}
                </a>
              )}
              {r.status === 'failed' && (
                <button
                  type="button"
                  onClick={() => handleRetry(r)}
                  disabled={retrying[r.id]}
                  className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-orange-600 hover:text-orange-700 disabled:opacity-50 transition-colors"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${retrying[r.id] ? 'animate-spin' : ''}`} aria-hidden />
                  {retrying[r.id] ? t('retrying') : tCommon('retry')}
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-gray-500 order-2 sm:order-1">
            {t('showing', { from: page * PAGE_SIZE + 1, to: Math.min((page + 1) * PAGE_SIZE, filtered.length), total: filtered.length })}
          </p>

          <div className="flex items-center gap-1 order-1 sm:order-2">
            <button
              type="button"
              onClick={() => setPage(p => Math.max(0, p - 1))}
              disabled={page === 0}
              className="px-3 py-1.5 text-sm font-medium text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              {tCommon('previous')}
            </button>

            {/* Desktop page numbers */}
            <div className="hidden sm:flex items-center gap-1">
              {pageRange(page, totalPages).map((p, i) =>
                p === '…' ? (
                  <span key={`ellipsis-${i}`} className="px-1.5 text-gray-400 text-sm">…</span>
                ) : (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPage(p)}
                    className={`w-8 h-8 text-sm font-medium rounded-lg transition-colors ${
                      page === p
                        ? 'bg-blue-600 text-white'
                        : 'text-gray-600 hover:bg-gray-100 border border-gray-200'
                    }`}
                  >
                    {p + 1}
                  </button>
                ),
              )}
            </div>

            {/* Mobile: just page indicator */}
            <span className="sm:hidden px-3 py-1.5 text-sm text-gray-500">
              {page + 1} / {totalPages}
            </span>

            <button
              type="button"
              onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))}
              disabled={page >= totalPages - 1}
              className="px-3 py-1.5 text-sm font-medium text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              {tCommon('next')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
