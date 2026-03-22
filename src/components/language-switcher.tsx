'use client';

import { useState, useRef, useEffect, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { locales, localeNames, localeFlags, type Locale } from '@/i18n/config';
import { setLocaleCookie } from '@/lib/locale';

interface Props {
  currentLocale: string;
  compact?: boolean; // true = just flag+code, false = flag+full name
}

export default function LanguageSwitcher({ currentLocale, compact = true }: Props) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const ref = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const current = (locales as readonly string[]).includes(currentLocale)
    ? (currentLocale as Locale)
    : 'en';

  async function handleSelect(locale: Locale) {
    setOpen(false);
    // Set cookie immediately so the refresh picks it up
    setLocaleCookie(locale);
    // Persist to profile + sync report language (fire-and-forget)
    fetch('/api/user/locale', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ locale, updateReportLanguage: true }),
    }).catch(() => {});
    startTransition(() => router.refresh());
  }

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        disabled={isPending}
        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition-colors disabled:opacity-50"
        aria-label="Select language"
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <span>{localeFlags[current]}</span>
        <span className="font-medium uppercase">{current}</span>
        <svg className={`w-3.5 h-3.5 transition-transform ${open ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {open && (
        <div
          role="listbox"
          className="absolute right-0 top-full mt-1.5 w-44 bg-white rounded-xl border border-gray-200 shadow-lg py-1 z-50"
        >
          {locales.map((locale) => (
            <button
              key={locale}
              role="option"
              aria-selected={locale === current}
              onClick={() => handleSelect(locale)}
              className={
                'w-full flex items-center gap-2.5 px-3.5 py-2 text-sm transition-colors ' +
                (locale === current
                  ? 'bg-brand-50 text-brand-700 font-semibold'
                  : 'text-gray-700 hover:bg-gray-50')
              }
            >
              <span className="text-base">{localeFlags[locale]}</span>
              <span>{localeNames[locale]}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
