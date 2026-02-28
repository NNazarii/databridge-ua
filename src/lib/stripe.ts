import Stripe from 'stripe';
import type { PricingPlan } from '@/types';

// ============================================================
// Stripe Client — server-only
// ============================================================

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2026-02-25.clover',
  typescript: true,
});

// ============================================================
// Pricing Plans Configuration
// Business rules: see constitution.md §8
// ============================================================

export const PLANS: PricingPlan[] = [
  {
    id: 'single',
    name: 'Single Report',
    price: 29,
    priceLabel: '€29',
    period: 'once',
    reports: 1,
    features: [
      'Full compliance report',
      'Risk score 0–100',
      'OFAC, EU, UK & UA sanctions screening',
      'Ownership structure & founders',
      '3-year financial summary',
      'Court cases check',
      'PDF download',
      'Available in EN / PL / DE',
    ],
    highlighted: false,
    stripePriceEnvKey: 'STRIPE_PRICE_SINGLE_REPORT',
  },
  {
    id: 'starter',
    name: 'Starter',
    price: 199,
    priceLabel: '€199',
    period: 'month',
    reports: 10,
    features: [
      '10 reports per month',
      'All Single Report features',
      'Dashboard & report history',
      'Email delivery with PDF',
      'Priority email support',
    ],
    highlighted: false,
    stripePriceEnvKey: 'STRIPE_PRICE_STARTER',
  },
  {
    id: 'professional',
    name: 'Professional',
    price: 499,
    priceLabel: '€499',
    period: 'month',
    reports: 50,
    features: [
      '50 reports per month',
      'All Starter features',
      'Company monitoring & alerts',
      'API access',
      'Webhook notifications',
      'Dedicated support',
    ],
    highlighted: true,
    stripePriceEnvKey: 'STRIPE_PRICE_PROFESSIONAL',
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    price: 999,
    priceLabel: '€999',
    period: 'month',
    reports: null, // unlimited
    features: [
      'Unlimited reports',
      'All Professional features',
      'White-label PDF branding',
      'Custom data integrations',
      'SLA 99.9% uptime',
      'Dedicated account manager',
    ],
    highlighted: false,
    stripePriceEnvKey: 'STRIPE_PRICE_ENTERPRISE',
  },
];

// ============================================================
// Helpers
// ============================================================

export function getPlanById(id: string): PricingPlan | undefined {
  return PLANS.find((plan) => plan.id === id);
}

export function getStripePriceId(planId: string): string | undefined {
  const plan = getPlanById(planId);
  if (!plan) return undefined;
  return process.env[plan.stripePriceEnvKey];
}
