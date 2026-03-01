'use client';

import { useState, type ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';

interface FaqItem { q: string; a: ReactNode }

const FAQ: FaqItem[] = [
  {
    q: 'What data sources do you use?',
    a: 'We query 128+ Ukrainian open data sources including the Unified State Register (EDR), the Ministry of Justice court registry, NAZK sanctions and asset declarations, Prozorro public procurement data, SMIDA financial disclosures, and the National Agency for Prevention of Corruption watchlists.',
  },
  {
    q: 'How current is the data?',
    a: 'Company registration and status data is queried in real time from official Ukrainian registries. Sanctions lists are updated daily. Financial statements are updated quarterly as companies file with SMIDA. Court registry data is typically updated within 24–48 hours of new filings.',
  },
  {
    q: 'Can I see a sample report before buying?',
    a: (
      <>
        Yes — download our{' '}
        <a
          href="/samples/sample-report-nova-post-en.pdf"
          target="_blank"
          rel="noopener noreferrer"
          className="text-brand-600 underline hover:text-brand-700 transition-colors"
        >
          sample compliance report
        </a>{' '}
        for Nova Post (Нова Пошта). It shows the full format including sanctions screening,
        risk scoring, ownership structure, and financial analysis. No sign-up required.
      </>
    ),
  },
  {
    q: 'Does this support CSDDD due diligence?',
    a: 'Our reports are designed to support the due diligence requirements of the EU Corporate Sustainability Due Diligence Directive (CSDDD). They cover supply-chain transparency, ownership structure, and risk factors relevant to CSDDD obligations. They do not constitute legal advice and should be reviewed by your compliance or legal team.',
  },
  {
    q: 'Can I cancel my subscription?',
    a: 'Yes, you can cancel at any time from your dashboard with no cancellation fees. You retain full access to all features and your remaining report quota until the end of the current billing period.',
  },
];

export default function PricingFaq() {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <div className="flex flex-col divide-y divide-surface-200 border border-surface-200 rounded-2xl overflow-hidden bg-white">
      {FAQ.map(({ q, a }, i) => (
        <div key={i}>
          <button
            type="button"
            onClick={() => setOpen(open === i ? null : i)}
            className="w-full flex items-center justify-between gap-4 px-6 py-5 text-left hover:bg-surface-50 transition-colors"
            aria-expanded={open === i}
          >
            <span className="text-sm font-semibold text-surface-800">{q}</span>
            <ChevronDown
              className={`w-4 h-4 text-surface-400 shrink-0 transition-transform duration-200 ${
                open === i ? 'rotate-180' : ''
              }`}
              aria-hidden="true"
            />
          </button>
          {open === i && (
            <div className="px-6 pb-5 border-t border-surface-100">
              <p className="pt-4 text-sm text-surface-600 leading-relaxed">{a}</p>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
