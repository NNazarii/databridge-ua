'use client';

import Link from 'next/link';
import { Check, ArrowRight } from 'lucide-react';
import { useTranslations } from 'next-intl';

export default function PricingPreview() {
  const t = useTranslations('pricing');
  const tCommon = useTranslations('common');

  type PlanVariant = 'default' | 'featured' | 'enterprise';

  interface Plan {
    name:        string;
    price:       string;
    period:      string;
    description: string;
    features:    string[];
    cta:         string;
    href:        string;
    badge?:      string;
    variant:     PlanVariant;
  }

  const PLANS: Plan[] = [
    {
      name:        t('singleReport'),
      price:       '€29',
      period:      t('oneTime'),
      description: t('findCompanyFirst'),
      features: [
        t('singleFeatures.fullReport'),
        t('singleFeatures.sanctions'),
        t('singleFeatures.riskScore'),
        t('singleFeatures.languages'),
        t('singleFeatures.legal'),
      ],
      cta:     t('buyReport'),
      href:    '/pricing',
      variant: 'default',
    },
    {
      name:        t('starterName'),
      price:       t('starterPrice'),
      period:      t('starterPeriod'),
      description: t('starterDesc'),
      features: [
        t('starterFeature1'),
        t('starterFeature2'),
        t('starterFeature3'),
        t('starterFeature4'),
      ],
      cta:     t('getStarted'),
      href:    '/pricing',
      variant: 'default',
    },
    {
      name:        t('professionalName'),
      price:       '€499',
      period:      t('perMonth'),
      description: t('professionalDesc'),
      features: [
        t('professionalReports'),
        t('professionalFeatures.allStarter'),
        t('professionalFeatures.monitoring'),
        t('professionalFeatures.api'),
        t('professionalFeatures.dedicatedSupport'),
      ],
      cta:     t('getStarted'),
      href:    '/pricing',
      badge:   t('mostPopular'),
      variant: 'featured',
    },
    {
      name:        t('enterpriseName'),
      price:       t('contactForPricing'),
      period:      '',
      description: t('enterpriseDesc'),
      features: [
        t('enterpriseFeatures.allPro'),
        t('enterpriseFeatures.whiteLabel'),
        t('enterpriseFeatures.customIntegrations'),
        t('enterpriseFeatures.sla'),
        t('enterpriseFeatures.accountManager'),
      ],
      cta:     tCommon('contactSales'),
      href:    '/pricing',
      variant: 'enterprise',
    },
  ];

  // Per-variant style maps
  const CARD: Record<PlanVariant, string> = {
    default:    'bg-white border border-surface-200',
    featured:   'bg-gradient-to-b from-brand-800 to-brand-950 border border-brand-700/60 shadow-[0_20px_60px_-10px_rgba(37,119,235,0.45)]',
    enterprise: 'bg-white border border-surface-200',
  };
  const DESC: Record<PlanVariant, string> = {
    default:    'text-surface-500',
    featured:   'text-brand-300',
    enterprise: 'text-surface-500',
  };
  const PRICE_VAL: Record<PlanVariant, string> = {
    default:    'text-surface-900',
    featured:   'text-white',
    enterprise: 'text-surface-900',
  };
  const PRICE_PER: Record<PlanVariant, string> = {
    default:    'text-surface-500',
    featured:   'text-brand-300',
    enterprise: 'text-surface-500',
  };
  const FEAT_ITEM: Record<PlanVariant, string> = {
    default:    'text-surface-600',
    featured:   'text-brand-100',
    enterprise: 'text-surface-600',
  };
  const CHECK: Record<PlanVariant, string> = {
    default:    'text-success',
    featured:   'text-brand-300',
    enterprise: 'text-success',
  };

  return (
    <section id="pricing" className="bg-surface-50 py-16 sm:py-20 lg:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Section header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <p className="text-sm font-semibold text-brand-600 uppercase tracking-widest mb-3">
            {t('badge')}
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-surface-900 mb-4">
            {t('tagline').split(',')[0]},{' '}
            <span className="gradient-text">{t('tagline').split(',')[1]?.trim()}</span>
          </h2>
          <p className="text-surface-500 text-lg leading-relaxed">
            {t('description')}
          </p>
        </div>

        {/* Plan cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
          {PLANS.map((plan) => (
            <div
              key={plan.name}
              className={`relative flex flex-col h-full rounded-2xl
                          ${plan.variant === 'featured' ? 'py-10 px-8' : 'py-8 px-8'}
                          ${CARD[plan.variant]}`}
            >
              {/* Badge */}
              {plan.badge && (
                <div className="absolute -top-3.5 left-0 right-0 flex justify-center">
                  <span className="bg-accent-500 text-white text-xs font-bold px-4 py-1.5 rounded-full shadow-sm">
                    {plan.badge}
                  </span>
                </div>
              )}

              {/* Header */}
              <div className="mb-6">
                <p className={`text-xs font-semibold uppercase tracking-wider mb-1.5 ${
                  plan.variant === 'featured' ? 'text-brand-300' : 'text-surface-400'
                }`}>
                  {plan.name}
                </p>
                <div className="flex items-baseline gap-1.5 mb-3">
                  <span className={`font-display font-bold leading-none ${plan.variant === 'enterprise' ? 'text-2xl' : 'text-5xl'} ${PRICE_VAL[plan.variant]}`}>
                    {plan.price}
                  </span>
                  {plan.period && (
                    <span className={`text-sm ${PRICE_PER[plan.variant]}`}>
                      {plan.period}
                    </span>
                  )}
                </div>
                <p className={`text-sm leading-relaxed ${DESC[plan.variant]}`}>
                  {plan.description}
                </p>
              </div>

              {/* Divider */}
              <div className={`mb-6 h-px ${plan.variant === 'featured' ? 'bg-brand-700/60' : 'bg-surface-100'}`} />

              {/* Features */}
              <ul className="flex flex-col gap-3.5 flex-1 mb-8">
                {plan.features.map(feat => (
                  <li key={feat} className="flex items-start gap-3 text-sm">
                    <Check
                      className={`w-4 h-4 shrink-0 mt-0.5 ${CHECK[plan.variant]}`}
                      strokeWidth={2.5}
                      aria-hidden="true"
                    />
                    <span className={FEAT_ITEM[plan.variant]}>{feat}</span>
                  </li>
                ))}
              </ul>

              {/* CTA */}
              <Link
                href={plan.href}
                className={`mt-auto inline-flex items-center justify-center gap-2 py-3 px-6 rounded-xl
                            font-semibold text-sm transition-all duration-200 w-full ${
                  plan.variant === 'featured'
                    ? 'bg-white text-brand-700 hover:bg-brand-50 shadow-sm'
                    : 'btn-primary'
                }`}
              >
                {plan.cta}
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          ))}
        </div>

        <div className="text-center mt-10">
          <Link
            href="/pricing"
            className="text-sm text-brand-600 hover:text-brand-700 font-medium inline-flex items-center gap-1 transition-colors"
          >
            {t('compareAll')}
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
