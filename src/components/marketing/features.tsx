'use client';

import { FileText, ShieldCheck, Gauge, Languages, Bell, Code } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';

interface FeatureConfig {
  icon:      LucideIcon;
  titleKey:  string;
  descKey:   string;
  gradient:  string;
  iconColor: string;
}

const FEATURE_CONFIGS: FeatureConfig[] = [
  {
    icon:      FileText,
    titleKey:  'feature1Title',
    descKey:   'feature1Desc',
    gradient:  'from-brand-50 to-brand-100',
    iconColor: 'text-brand-600',
  },
  {
    icon:      ShieldCheck,
    titleKey:  'feature2Title',
    descKey:   'feature2Desc',
    gradient:  'from-success-bg to-green-100',
    iconColor: 'text-success',
  },
  {
    icon:      Gauge,
    titleKey:  'feature3Title',
    descKey:   'feature3Desc',
    gradient:  'from-accent-50 to-orange-100',
    iconColor: 'text-accent-600',
  },
  {
    icon:      Languages,
    titleKey:  'feature4Title',
    descKey:   'feature4Desc',
    gradient:  'from-info-bg to-blue-100',
    iconColor: 'text-info',
  },
  {
    icon:      Bell,
    titleKey:  'feature5Title',
    descKey:   'feature5Desc',
    gradient:  'from-warning-bg to-yellow-100',
    iconColor: 'text-warning',
  },
  {
    icon:      Code,
    titleKey:  'feature6Title',
    descKey:   'feature6Desc',
    gradient:  'from-surface-100 to-surface-200',
    iconColor: 'text-surface-600',
  },
] as const;

export default function Features() {
  const t = useTranslations('landing');

  return (
    <section id="features" className="bg-surface-50 py-16 sm:py-20 lg:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Section header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <p className="text-sm font-semibold text-brand-600 uppercase tracking-widest mb-3">
            {t('featuresLabel')}
          </p>
          <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-surface-900 mb-4 break-words">
            {t('featuresTitlePart1')}{' '}
            <span className="gradient-text">{t('featuresTitleHighlight')}</span>
          </h2>
          <p className="text-surface-500 text-lg leading-relaxed">
            {t('featuresSubtitle')}
          </p>
        </div>

        {/* 3-column grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURE_CONFIGS.map(({ icon: Icon, titleKey, descKey, gradient, iconColor }) => (
            <article
              key={titleKey}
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

              <h3 className="font-display text-base lg:text-lg font-semibold text-surface-900 mb-2 break-words hyphens-auto">
                {t(titleKey as Parameters<typeof t>[0])}
              </h3>
              <p className="text-surface-500 text-sm leading-relaxed flex-1">
                {t(descKey as Parameters<typeof t>[0])}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
