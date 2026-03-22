'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Search, Loader2, AlertTriangle, Building2 } from 'lucide-react';
import CompanyCard from '@/components/reports/company-card';
import ReportPreview from '@/components/reports/report-preview';
import type { SearchResult } from '@/types';
import { useTranslations } from 'next-intl';

const QUICK_SEARCHES = ['Nova Poshta', 'Ukrnafta', 'DTEK', 'Oschadbank', 'Rozetka'];

export default function SearchContent() {
  const t = useTranslations('search');
  const tCommon = useTranslations('common');
  const searchParams = useSearchParams();
  const router = useRouter();

  const initialQ = searchParams.get('q') ?? '';
  const [query, setQuery] = useState(initialQ);
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<SearchResult | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const doSearch = useCallback(async (q: string) => {
    if (q.trim().length < 2) { setResults([]); setSearched(false); return; }
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/companies/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: q }),
      });
      const json = await res.json();
      if (json.success) {
        setResults(json.data as SearchResult[]);
        setSelected(prev => prev ?? (json.data[0] ?? null));
      } else {
        setError(json.error ?? 'Search failed');
      }
    } catch {
      setError('Network error');
    } finally {
      setLoading(false);
      setSearched(true);
    }
  }, []);

  // Auto-search on mount if ?q= present
  useEffect(() => {
    if (initialQ.length >= 2) doSearch(initialQ);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleQueryChange(value: string) {
    setQuery(value);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      router.replace(value ? `/search?q=${encodeURIComponent(value)}` : '/search', { scroll: false });
      doSearch(value);
    }, 400);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (debounceRef.current) clearTimeout(debounceRef.current);
    router.replace(query ? `/search?q=${encodeURIComponent(query)}` : '/search', { scroll: false });
    doSearch(query);
  }

  return (
    <div className="min-h-screen bg-surface-50 pt-16">
      {/* Top bar */}
      <div className="bg-white border-b border-surface-200 px-4 py-4">
        <div className="max-w-7xl mx-auto">
          <form onSubmit={handleSubmit} className="flex gap-2 max-w-2xl">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400" aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={e => handleQueryChange(e.target.value)}
                placeholder={t('placeholder')}
                className="w-full pl-9 pr-4 py-2.5 text-sm bg-surface-50 border border-surface-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-400 transition-all placeholder:text-surface-400"
                autoFocus
              />
            </div>
            <button type="submit" className="btn-primary px-5 py-2.5 text-sm">
              {tCommon('search')}
            </button>
          </form>

          {/* Quick search */}
          <div className="flex flex-wrap gap-2 mt-3">
            {QUICK_SEARCHES.map(q => (
              <button
                key={q}
                type="button"
                onClick={() => { setQuery(q); handleQueryChange(q); }}
                className="text-xs px-3 py-1.5 rounded-lg bg-surface-100 hover:bg-surface-200 text-surface-600 font-medium transition-colors"
              >
                {q}
              </button>
            ))}
          </div>

          <p className="mt-2.5 text-xs text-surface-400">
            {t('wantToSee')}{' '}
            <a
              href="/samples/sample-report-nova-post-en.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="text-brand-600 hover:text-brand-700 font-medium transition-colors"
            >
              {t('downloadSample')}
            </a>
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        {!searched && !loading && (
          <div className="flex flex-col items-center justify-center gap-4 mt-20 text-surface-400">
            <Building2 className="w-12 h-12" strokeWidth={1} />
            <p className="text-lg font-medium">{t('title')}</p>
            <p className="text-sm text-center max-w-sm">
              {t('tryDifferent')}
            </p>
          </div>
        )}

        {searched && (
          <div className="flex flex-col lg:flex-row gap-6">
            {/* Results list — 2/5 width */}
            <div className="lg:w-2/5 flex flex-col gap-3">
              <p className="text-xs text-surface-400 font-medium px-1">
                {loading
                  ? tCommon('loading')
                  : error
                  ? tCommon('error')
                  : `${results.length} ${results.length !== 1 ? t('results') : t('result')}`}
              </p>

              {loading && (
                <div className="flex justify-center py-12">
                  <Loader2 className="w-6 h-6 animate-spin text-brand-500" />
                </div>
              )}

              {error && !loading && (
                <div className="flex items-center gap-2 text-sm text-danger bg-danger-bg rounded-xl px-4 py-3 border border-danger/20">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  {error}
                </div>
              )}

              {!loading && !error && results.length === 0 && (
                <div className="text-center py-12 text-surface-400 text-sm">
                  {t('noResults')} <strong className="text-surface-600">&ldquo;{query}&rdquo;</strong>
                </div>
              )}

              {!loading && results.map(company => (
                <CompanyCard
                  key={company.edrpou}
                  company={company}
                  selected={selected?.edrpou === company.edrpou}
                  onClick={() => setSelected(company)}
                />
              ))}

              {/* Skeleton while loading */}
              {loading && (
                <div className="flex flex-col gap-3">
                  {[1, 2, 3].map(n => (
                    <div key={n} className="skeleton h-24 rounded-xl" />
                  ))}
                </div>
              )}
            </div>

            {/* Preview panel — 3/5 width */}
            <div className="lg:w-3/5">
              {selected ? (
                <ReportPreview edrpou={selected.edrpou} />
              ) : !loading && (
                <div className="flex flex-col items-center justify-center gap-3 h-48 text-surface-400 bg-white rounded-2xl border border-surface-200">
                  <Building2 className="w-8 h-8" strokeWidth={1} />
                  <p className="text-sm">{t('selectCompany')}</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
