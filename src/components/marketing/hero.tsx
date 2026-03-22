'use client';

import { Search } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useTranslations } from 'next-intl';

export default function Hero() {
  const t = useTranslations('landing');
  const tCommon = useTranslations('common');
  const router = useRouter();
  const [query, setQuery] = useState('');

  const TRUST_BADGES = [
    t('sanctions'),
    t('fast'),
    t('languages'),
    t('csddd'),
  ] as const;

  const STATS = [
    { value: t('stat1Value'), label: t('stat1Label') },
    { value: t('stat2Value'), label: t('stat2Label') },
    { value: t('stat3Value'), label: t('stat3Label') },
    { value: t('stat4Value'), label: t('stat4Label') },
  ] as const;

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const q = query.trim();
    if (q) router.push(`/search?q=${encodeURIComponent(q)}`);
  }

  return (
    <section className="relative overflow-hidden bg-white pt-28 pb-24 sm:pt-36 sm:pb-32">

      {/* Decorative gradient circles */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute -top-56 -right-56 w-[680px] h-[680px] rounded-full bg-gradient-to-bl from-brand-200 to-brand-50 opacity-60 blur-xl" />
        <div className="absolute -bottom-40 -left-40 w-[520px] h-[520px] rounded-full bg-gradient-to-tr from-accent-200 to-accent-50 opacity-50 blur-xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[640px] h-[640px] rounded-full bg-gradient-to-r from-brand-100/40 to-transparent blur-2xl" />
      </div>

      <div className="relative max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">

        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-success-bg border border-success/30 text-sm font-medium text-surface-700 mb-8 animate-fade-in">
          <span className="w-2 h-2 rounded-full bg-success animate-pulse shrink-0" aria-hidden="true" />
          {t('badge')}
        </div>

        {/* Headline */}
        <h1
          className="font-display text-3xl sm:text-4xl lg:text-5xl xl:text-6xl font-bold leading-[1.15] tracking-tight text-surface-900 mb-6 animate-slide-up break-words"
          style={{ animationDelay: '80ms' }}
        >
          {t('heroTitle')}{' '}
          <span className="gradient-text">{t('heroHighlight')}</span>
        </h1>

        {/* Subheading */}
        <p
          className="text-lg sm:text-xl text-surface-500 leading-relaxed mb-10 animate-slide-up"
          style={{ animationDelay: '160ms' }}
        >
          {t('heroDescription')}
        </p>

        {/* Search bar */}
        <form
          onSubmit={handleSearch}
          className="flex gap-2 sm:gap-3 max-w-2xl mx-auto mb-5 animate-slide-up"
          style={{ animationDelay: '240ms' }}
        >
          <div className="relative flex-1">
            <Search
              className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-surface-400 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder={t('searchPlaceholder')}
              aria-label="Search Ukrainian companies by name or EDRPOU code"
              className="input-field pl-12 py-4 text-base shadow-sm"
            />
          </div>
          <button
            type="submit"
            className="btn-primary px-8 py-4 text-base whitespace-nowrap shrink-0"
          >
            {tCommon('search')}
          </button>
        </form>

        {/* Sample report CTA */}
        <div
          className="flex flex-wrap items-center justify-center gap-3 mb-10 animate-fade-in"
          style={{ animationDelay: '280ms' }}
        >
          <a
            href="/samples/sample-report-nova-post-en.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="btn-secondary text-sm py-2 px-5"
          >
            {t('downloadSample')}
          </a>
          <span className="text-xs text-surface-400">
            {t('sampleNote')}
          </span>
        </div>

        {/* Trust badges */}
        <div
          className="flex flex-wrap items-center justify-center gap-x-1 gap-y-2 mb-16 animate-fade-in"
          style={{ animationDelay: '320ms' }}
        >
          {TRUST_BADGES.map((label, idx) => (
            <span key={label} className="inline-flex items-center">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-100 text-xs sm:text-sm text-surface-600 font-medium break-words max-w-[200px] sm:max-w-none text-center">
                <svg width="13" height="13" viewBox="0 0 13 13" fill="none" aria-hidden="true" className="shrink-0">
                  <circle cx="6.5" cy="6.5" r="6.5" fill="#2577eb" fillOpacity="0.12" />
                  <path d="M3.5 6.5l2 2 4-4" stroke="#2577eb" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                {label}
              </span>
              {idx < TRUST_BADGES.length - 1 && (
                <span className="mx-1 text-surface-300 select-none" aria-hidden="true">·</span>
              )}
            </span>
          ))}
        </div>

        {/* Stats grid — unified card */}
        <div
          className="grid grid-cols-2 sm:grid-cols-4 gap-px bg-surface-200 rounded-2xl overflow-hidden shadow-sm animate-scale-in"
          style={{ animationDelay: '400ms' }}
          role="list"
          aria-label="Platform statistics"
        >
          {STATS.map(({ value, label }) => (
            <div key={label} className="bg-white px-3 py-6 text-center min-w-0" role="listitem">
              <div className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-surface-900 leading-none mb-1.5 break-words hyphens-auto">
                {value}
              </div>
              <div className="text-xs text-surface-400 leading-snug break-words">{label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
