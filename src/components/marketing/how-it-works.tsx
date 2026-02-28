import { Search, BarChart3, Download } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

interface Step {
  num:         number;
  icon:        LucideIcon;
  title:       string;
  description: string;
  /** Tailwind gradient for the circle background */
  circleBg:    string;
  /** Tailwind shadow color for glow */
  shadow:      string;
}

const STEPS: Step[] = [
  {
    num:         1,
    icon:        Search,
    title:       'Search',
    description: 'Enter a company name or 8-digit EDRPOU code. Our system auto-detects the input type and queries 128+ Ukrainian open-data sources in real time.',
    circleBg:    'from-brand-500 to-brand-700',
    shadow:      'shadow-brand-200',
  },
  {
    num:         2,
    icon:        BarChart3,
    title:       'Analyze',
    description: 'A composite risk score is calculated across 5 weighted factors — sanctions exposure, financial health, legal proceedings, ownership transparency, and company status.',
    circleBg:    'from-accent-400 to-accent-600',
    shadow:      'shadow-accent-200',
  },
  {
    num:         3,
    icon:        Download,
    title:       'Download',
    description: 'Receive a professionally formatted compliance report in English, Polish, or German — ready for your regulator, bank, legal team, or procurement committee.',
    circleBg:    'from-emerald-400 to-emerald-600',
    shadow:      'shadow-green-200',
  },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="bg-white py-16 sm:py-20 lg:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Section header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <p className="text-sm font-semibold text-brand-600 uppercase tracking-widest mb-3">
            How it Works
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-surface-900 mb-4">
            From search to report{' '}
            <span className="gradient-text">in three steps</span>
          </h2>
          <p className="text-surface-500 text-lg leading-relaxed">
            No installation required. Start verifying Ukrainian companies immediately —
            directly in your browser.
          </p>
        </div>

        {/* Steps — relative container for the connector line */}
        <div className="relative max-w-4xl mx-auto">

          {/*
            Connector line sits at circle-center height.
            Circles are w-20 h-20 (5rem), so center = 2.5rem = top-10.
            left/right = 100%/6 ≈ 16.67% (column-center of a 3-col equal grid).
          */}
          <div
            className="hidden md:block absolute top-10 h-0.5 bg-gradient-to-r from-brand-200 via-accent-200 to-emerald-200"
            style={{ left: 'calc(100% / 6)', right: 'calc(100% / 6)' }}
            aria-hidden="true"
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-8">
            {STEPS.map(({ num, icon: Icon, title, description, circleBg, shadow }) => (
              <div key={num} className="flex flex-col items-center text-center">

                {/* Numbered gradient circle — z-10 to sit above the connector line */}
                <div className="relative z-10 mb-7">
                  <div
                    className={`w-20 h-20 rounded-full bg-gradient-to-br ${circleBg}
                                flex items-center justify-center
                                shadow-xl ${shadow}`}
                  >
                    <Icon className="w-8 h-8 text-white" strokeWidth={1.75} aria-hidden="true" />
                  </div>

                  {/* Step-number badge */}
                  <span
                    className="absolute -top-2 -right-2 w-6 h-6 rounded-full
                               bg-surface-900 border-2 border-white
                               text-white text-[10px] font-bold
                               flex items-center justify-center select-none"
                    aria-label={`Step ${num}`}
                  >
                    {num}
                  </span>
                </div>

                <h3 className="font-display text-xl font-bold text-surface-900 mb-3">
                  {title}
                </h3>
                <p className="text-surface-500 text-sm leading-relaxed max-w-[18rem]">
                  {description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
