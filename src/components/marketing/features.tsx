'use client';

import { FileText, ShieldCheck, Gauge, Languages, Bell, Code } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';

interface Feature {
  icon:        LucideIcon;
  title:       string;
  description: string;
  /** Tailwind gradient classes for the icon container */
  gradient:    string;
  /** Tailwind text color for the icon */
  iconColor:   string;
}

const FEATURE_CONFIGS = [
  {
    icon:      FileText,
    title:     'Full Compliance Reports',
    description: 'Comprehensive PDF reports covering company structure, ownership analysis, financial summary, and risk assessment — formatted for regulatory submission.',
    gradient:  'from-brand-50 to-brand-100',
    iconColor: 'text-brand-600',
  },
  {
    icon:      ShieldCheck,
    title:     'Sanctions Screening',
    description: 'Cross-referenced against OFAC SDN, EU Consolidated, UK Sanctions, and UA NAZK lists. Detects direct entity matches, UBO links, and indirect network exposure.',
    gradient:  'from-success-bg to-green-100',
    iconColor: 'text-success',
  },
  {
    icon:      Gauge,
    title:     'Risk Score 0–100',
    description: 'Composite score weighted across 5 factors: company status, sanctions, financial health, legal proceedings, and ownership transparency.',
    gradient:  'from-accent-50 to-orange-100',
    iconColor: 'text-accent-600',
  },
  {
    icon:      Languages,
    title:     'Multi-Language Output',
    description: 'Generate reports in English, Polish, or German — ready for EU cross-border compliance, CSDDD due diligence, and procurement documentation.',
    gradient:  'from-info-bg to-blue-100',
    iconColor: 'text-info',
  },
  {
    icon:      Bell,
    title:     'Ongoing Monitoring',
    description: 'Automatic alerts when a monitored company changes registration status, appears on a new sanctions list, or files court proceedings.',
    gradient:  'from-warning-bg to-yellow-100',
    iconColor: 'text-warning',
  },
  {
    icon:      Code,
    title:     'REST API Access',
    description: 'Integrate compliance checks directly into your ERP, CRM, or procurement platform via a clean REST API with full documentation (Pro+ plans).',
    gradient:  'from-surface-100 to-surface-200',
    iconColor: 'text-surface-600',
  },
] as const;

export default function Features() {
  const t = useTranslations('landing');

  const FEATURES: Feature[] = FEATURE_CONFIGS.map(f => ({ ...f }));

  return (
    <section id="features" className="bg-surface-50 py-16 sm:py-20 lg:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Section header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <p className="text-sm font-semibold text-brand-600 uppercase tracking-widest mb-3">
            Features
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-surface-900 mb-4">
            {t('featuresTitle').split('Ukrainian')[0]}
            <span className="gradient-text">Ukrainian compliance</span>
          </h2>
          <p className="text-surface-500 text-lg leading-relaxed">
            {t('featuresSubtitle')}
          </p>
        </div>

        {/* 3-column grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES.map(({ icon: Icon, title, description, gradient, iconColor }) => (
            <article
              key={title}
              className="group bg-white rounded-2xl border border-surface-200 p-6 flex flex-col
                         transition-all duration-200 hover:shadow-lg hover:-translate-y-0.5 hover:border-surface-300"
            >
              {/* Icon container */}
              <div
                className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${gradient}
                            flex items-center justify-center mb-5 shrink-0
                            transition-transform duration-200 group-hover:scale-105`}
              >
                <Icon className={`w-7 h-7 ${iconColor}`} strokeWidth={1.75} aria-hidden="true" />
              </div>

              <h3 className="font-display text-lg font-semibold text-surface-900 mb-2">
                {title}
              </h3>
              <p className="text-surface-500 text-sm leading-relaxed flex-1">
                {description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
