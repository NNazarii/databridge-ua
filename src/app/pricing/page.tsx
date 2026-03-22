import Footer from '@/components/marketing/footer';
import PricingFaq from '@/components/marketing/pricing-faq';
import Link from 'next/link';
import { Check, ArrowRight } from 'lucide-react';
import type { Metadata } from 'next';
import { PaddleCheckoutButton } from '@/components/paddle-checkout';
import { createSupabaseServer } from '@/lib/supabase';
import { getTranslations } from 'next-intl/server';

export const metadata: Metadata = {
  title: 'Pricing — DataBridge UA',
  description: 'Transparent pricing for Ukrainian company compliance reports. Single reports from €29, or subscribe for ongoing monitoring.',
};

interface Card {
  id:          string;
  name:        string;
  price:       string;
  period:      string;
  reports:     string;
  description: string;
  features:    string[];
  cta:         string;
  ctaHref:     string;
  priceId?:    string; // Paddle price ID; if absent, render a Link instead
  highlighted: boolean;
  badge?:      string;
}

function PlanCard({ card, userEmail, isLoggedIn }: { card: Card; userEmail?: string; isLoggedIn: boolean }) {
  const hl = card.highlighted;

  const btnBase = `inline-flex items-center justify-center gap-2 py-3 px-6 rounded-xl font-semibold text-sm transition-all duration-200 w-full`;
  const btnHL   = `${btnBase} bg-white text-brand-700 hover:bg-brand-50`;
  const btnPrimary = `${btnBase} btn-primary`;

  // ── CTA per plan type ────────────────────────────────────────
  let cta: React.ReactNode;

  if (card.id === 'single') {
    // Single report — purchase always starts from the company search page
    cta = (
      <div className="flex flex-col gap-2">
        <Link href="/search" className={hl ? btnHL : btnPrimary}>
          {card.cta}
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Link>
        <p className={`text-xs text-center ${hl ? 'text-brand-400' : 'text-surface-400'}`}>
          {card.description}
        </p>
      </div>
    );
  } else if (card.id === 'enterprise') {
    // Enterprise — always a contact link
    cta = (
      <Link href={card.ctaHref} className={hl ? btnHL : btnPrimary}>
        {card.cta}
        <ArrowRight className="w-4 h-4" aria-hidden="true" />
      </Link>
    );
  } else if (card.priceId) {
    // Starter / Professional subscription
    if (isLoggedIn) {
      cta = (
        <PaddleCheckoutButton
          priceId={card.priceId}
          label={card.cta}
          userEmail={userEmail}
          className={`${hl ? btnHL : btnPrimary} disabled:opacity-60 disabled:cursor-not-allowed`}
        />
      );
    } else {
      cta = (
        <Link href={`/signup?redirect=/pricing`} className={hl ? btnHL : btnPrimary}>
          {card.cta}
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Link>
      );
    }
  } else {
    // Fallback plain link
    cta = (
      <Link href={card.ctaHref} className={hl ? btnHL : btnPrimary}>
        {card.cta}
        <ArrowRight className="w-4 h-4" aria-hidden="true" />
      </Link>
    );
  }

  return (
    <div className={`relative flex flex-col rounded-2xl ${hl ? 'py-10 px-8' : 'py-8 px-8'} ${
      hl
        ? 'bg-gradient-to-b from-brand-800 to-brand-950 border border-brand-700/60 shadow-[0_20px_60px_-10px_rgba(37,119,235,0.45)]'
        : 'bg-white border border-surface-200'
    }`}>

      {card.badge && (
        <div className="absolute -top-3.5 left-0 right-0 flex justify-center">
          <span className="bg-accent-500 text-white text-xs font-bold px-4 py-1.5 rounded-full shadow-sm">
            {card.badge}
          </span>
        </div>
      )}

      <p className={`text-xs font-semibold uppercase tracking-wider mb-1.5 ${hl ? 'text-brand-300' : 'text-surface-400'}`}>
        {card.name}
      </p>
      <div className="flex items-baseline gap-1.5 mb-1">
        <span className={`font-display text-5xl font-bold leading-none ${hl ? 'text-white' : 'text-surface-900'}`}>
          {card.price}
        </span>
        <span className={`text-sm ${hl ? 'text-brand-300' : 'text-surface-500'}`}>{card.period}</span>
      </div>
      <p className={`text-xs font-semibold mb-3 ${hl ? 'text-brand-400' : 'text-brand-600'}`}>{card.reports}</p>

      <div className={`mb-6 h-px ${hl ? 'bg-brand-700/60' : 'bg-surface-100'}`} />

      <ul className="flex flex-col gap-3 flex-1 mb-8">
        {card.features.map(f => (
          <li key={f} className="flex items-start gap-2.5 text-sm">
            <Check
              className={`w-4 h-4 shrink-0 mt-0.5 ${hl ? 'text-brand-300' : 'text-success'}`}
              strokeWidth={2.5}
              aria-hidden="true"
            />
            <span className={hl ? 'text-brand-100' : 'text-surface-600'}>{f}</span>
          </li>
        ))}
      </ul>

      {cta}
    </div>
  );
}

export default async function PricingPage() {
  const t = await getTranslations('pricing');
  const supabase = await createSupabaseServer();
  const { data: { user } } = await supabase.auth.getUser();
  const userEmail  = user?.email ?? undefined;
  const isLoggedIn = !!user;

  const CARDS: Card[] = [
    {
      id:          'single',
      name:        t('singleReport'),
      price:       '€29',
      period:      t('oneTime'),
      reports:     t('report'),
      description: t('findCompanyFirst'),
      features: [
        t('singleFeatures.fullReport'),
        t('singleFeatures.riskScore'),
        t('singleFeatures.sanctions'),
        t('singleFeatures.ownership'),
        t('singleFeatures.financial'),
        t('singleFeatures.legal'),
        t('singleFeatures.languages'),
      ],
      cta:         t('searchCompanyButton'),
      ctaHref:     '/search',
      highlighted: false,
    },
    {
      id:          'starter',
      name:        'Starter',
      price:       '€199',
      period:      t('perMonth'),
      reports:     '10 reports / month',
      description: 'For teams running regular checks on Ukrainian business partners.',
      features: [
        t('starterFeatures.allSingle'),
        t('starterFeatures.dashboard'),
        t('starterFeatures.email'),
        t('starterFeatures.support'),
      ],
      cta:         t('getStarted'),
      ctaHref:     '/signup?plan=starter',
      priceId:     process.env.NEXT_PUBLIC_PADDLE_PRICE_STARTER,
      highlighted: false,
    },
    {
      id:          'professional',
      name:        'Professional',
      price:       '€499',
      period:      t('perMonth'),
      reports:     '50 reports / month',
      description: 'For compliance teams with ongoing Ukrainian partner monitoring needs.',
      features: [
        t('professionalFeatures.allStarter'),
        t('professionalFeatures.monitoring'),
        t('professionalFeatures.api'),
        t('professionalFeatures.webhooks'),
        t('professionalFeatures.dedicatedSupport'),
      ],
      cta:         t('getStarted'),
      ctaHref:     '/signup?plan=professional',
      priceId:     process.env.NEXT_PUBLIC_PADDLE_PRICE_PROFESSIONAL,
      highlighted: true,
      badge:       t('mostPopular'),
    },
    {
      id:          'enterprise',
      name:        t('enterprise'),
      price:       '€999',
      period:      t('perMonth'),
      reports:     t('unlimitedReports'),
      description: 'For organisations with high-volume workflows and custom integration needs.',
      features: [
        t('enterpriseFeatures.allPro'),
        t('enterpriseFeatures.whiteLabel'),
        t('enterpriseFeatures.customIntegrations'),
        t('enterpriseFeatures.sla'),
        t('enterpriseFeatures.accountManager'),
      ],
      cta:         'Contact Sales',
      ctaHref:     '/contact?plan=enterprise',
      highlighted: false,
    },
  ];

  return (
    <>
      <main className="bg-surface-50 min-h-screen pt-16">

        {/* Hero */}
        <section className="bg-white border-b border-surface-200 pt-28 pb-16 px-4">
          <div className="max-w-3xl mx-auto text-center">
            <p className="text-sm font-semibold text-brand-600 uppercase tracking-widest mb-3">{t('title')}</p>
            <h1 className="font-display text-4xl sm:text-5xl font-bold text-surface-900 mb-4">
              Transparent pricing,{' '}
              <span className="gradient-text">no hidden fees</span>
            </h1>
            <p className="text-surface-500 text-lg leading-relaxed">
              {t('subtitle')}
            </p>
          </div>
        </section>

        {/* Plan cards */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 items-center">
            {CARDS.map(card => <PlanCard key={card.id} card={card} userEmail={userEmail} isLoggedIn={isLoggedIn} />)}
          </div>
          <p className="text-center text-xs text-surface-400 mt-6">
            {t('allPricesEur')}
          </p>
        </section>

        {/* FAQ */}
        <section className="max-w-3xl mx-auto px-4 sm:px-6 pb-24">
          <h2 className="font-display text-2xl font-bold text-surface-900 text-center mb-10">
            Frequently Asked Questions
          </h2>
          <PricingFaq />
        </section>

      </main>
      <Footer />
    </>
  );
}
