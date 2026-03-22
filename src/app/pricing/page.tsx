import Navbar from '@/components/marketing/navbar';
import Footer from '@/components/marketing/footer';
import PricingFaq from '@/components/marketing/pricing-faq';
import Link from 'next/link';
import { Check, ArrowRight } from 'lucide-react';
import type { Metadata } from 'next';
import { PaddleCheckoutButton } from '@/components/paddle-checkout';
import { createSupabaseServer } from '@/lib/supabase';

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

const CARDS: Card[] = [
  {
    id:          'single',
    name:        'Single Report',
    price:       '€29',
    period:      'one-time',
    reports:     '1 report',
    description: 'Perfect for occasional due diligence on individual Ukrainian companies.',
    features: [
      'Full compliance report (PDF)',
      'Risk score 0–100 with breakdown',
      'OFAC, EU, UK & UA sanctions screening',
      'Ownership structure & UBOs',
      '3-year financial summary',
      'Court cases & legal proceedings',
      'Available in EN / PL / DE',
    ],
    cta:         'Search Company',
    ctaHref:     '/search',
    highlighted: false,
  },
  {
    id:          'starter',
    name:        'Starter',
    price:       '€199',
    period:      '/month',
    reports:     '10 reports / month',
    description: 'For teams running regular checks on Ukrainian business partners.',
    features: [
      'All Single Report features',
      'Dashboard & report history',
      'Email PDF delivery',
      'Priority email support',
    ],
    cta:         'Get Started',
    ctaHref:     '/signup?plan=starter',
    priceId:     process.env.NEXT_PUBLIC_PADDLE_PRICE_STARTER,
    highlighted: false,
  },
  {
    id:          'professional',
    name:        'Professional',
    price:       '€499',
    period:      '/month',
    reports:     '50 reports / month',
    description: 'For compliance teams with ongoing Ukrainian partner monitoring needs.',
    features: [
      'All Starter features',
      'Company monitoring & alerts',
      'REST API access',
      'Webhook notifications',
      'Dedicated support',
    ],
    cta:         'Get Started',
    ctaHref:     '/signup?plan=professional',
    priceId:     process.env.NEXT_PUBLIC_PADDLE_PRICE_PROFESSIONAL,
    highlighted: true,
    badge:       'Most Popular',
  },
  {
    id:          'enterprise',
    name:        'Enterprise',
    price:       '€999',
    period:      '/month',
    reports:     'Unlimited reports',
    description: 'For organisations with high-volume workflows and custom integration needs.',
    features: [
      'All Professional features',
      'White-label PDF branding',
      'Custom data integrations',
      'SLA 99.9% uptime',
      'Dedicated account manager',
    ],
    cta:         'Contact Sales',
    ctaHref:     '/contact?plan=enterprise',
    highlighted: false,
  },
];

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
          Search Company
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Link>
        <p className={`text-xs text-center ${hl ? 'text-brand-400' : 'text-surface-400'}`}>
          Find a company first, then purchase your report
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
          Sign Up to Subscribe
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
      <p className={`text-sm leading-relaxed mb-6 ${hl ? 'text-brand-300' : 'text-surface-500'}`}>{card.description}</p>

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
  const supabase = await createSupabaseServer();
  const { data: { user } } = await supabase.auth.getUser();
  const userEmail  = user?.email ?? undefined;
  const isLoggedIn = !!user;

  return (
    <>
      <Navbar />
      <main className="bg-surface-50 min-h-screen">

        {/* Hero */}
        <section className="bg-white border-b border-surface-200 pt-28 pb-16 px-4">
          <div className="max-w-3xl mx-auto text-center">
            <p className="text-sm font-semibold text-brand-600 uppercase tracking-widest mb-3">Pricing</p>
            <h1 className="font-display text-4xl sm:text-5xl font-bold text-surface-900 mb-4">
              Transparent pricing,{' '}
              <span className="gradient-text">no hidden fees</span>
            </h1>
            <p className="text-surface-500 text-lg leading-relaxed">
              Start with a single report or subscribe for ongoing Ukrainian compliance monitoring.
              No setup fees, cancel anytime.
            </p>
          </div>
        </section>

        {/* Plan cards */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 items-center">
            {CARDS.map(card => <PlanCard key={card.id} card={card} userEmail={userEmail} isLoggedIn={isLoggedIn} />)}
          </div>
          <p className="text-center text-xs text-surface-400 mt-6">
            All prices in EUR, exclusive of VAT where applicable. Subscriptions billed monthly. Cancel anytime.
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
