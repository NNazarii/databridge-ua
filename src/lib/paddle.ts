import { Paddle, Environment } from '@paddle/paddle-node-sdk';

// ============================================================
// Paddle Client — server-only
// ============================================================

export const paddle = new Paddle(process.env.PADDLE_API_KEY!, {
  environment:
    process.env.PADDLE_ENVIRONMENT === 'sandbox'
      ? Environment.sandbox
      : Environment.production,
});

// ============================================================
// Price IDs — sourced from NEXT_PUBLIC_ env vars so they are
// also available to the browser bundle.
// ============================================================

export const PADDLE_PRICES = {
  singleReport: process.env.NEXT_PUBLIC_PADDLE_PRICE_SINGLE_REPORT ?? '',
  starter:      process.env.NEXT_PUBLIC_PADDLE_PRICE_STARTER       ?? '',
  professional: process.env.NEXT_PUBLIC_PADDLE_PRICE_PROFESSIONAL  ?? '',
  enterprise:   process.env.NEXT_PUBLIC_PADDLE_PRICE_ENTERPRISE    ?? '',
} as const;

// ============================================================
// Plan Quotas — monthly report allowances per plan
// ============================================================

export const PLAN_QUOTAS: Record<string, number> = {
  free:         0,
  starter:      10,
  professional: 50,
  enterprise:   9999,
};

// ============================================================
// Helpers
// ============================================================

/** Maps a Paddle price ID back to a plan name ('free' as fallback). */
export function getPlanByPriceId(priceId: string): string {
  if (!priceId) return 'free';
  if (priceId === process.env.NEXT_PUBLIC_PADDLE_PRICE_SINGLE_REPORT) return 'single';
  if (priceId === process.env.NEXT_PUBLIC_PADDLE_PRICE_STARTER)       return 'starter';
  if (priceId === process.env.NEXT_PUBLIC_PADDLE_PRICE_PROFESSIONAL)  return 'professional';
  if (priceId === process.env.NEXT_PUBLIC_PADDLE_PRICE_ENTERPRISE)    return 'enterprise';
  return 'free';
}

// ============================================================
// Backward-compatible exports used by /api/checkout
// ============================================================

export type PlanId = 'single' | 'starter' | 'professional' | 'enterprise';

export interface PaddlePlan {
  id:          PlanId;
  name:        string;
  period:      'once' | 'month';
  priceEnvKey: string;
}

export const PADDLE_PLANS: PaddlePlan[] = [
  { id: 'single',       name: 'Single Report', period: 'once',  priceEnvKey: 'NEXT_PUBLIC_PADDLE_PRICE_SINGLE_REPORT' },
  { id: 'starter',      name: 'Starter',        period: 'month', priceEnvKey: 'NEXT_PUBLIC_PADDLE_PRICE_STARTER'       },
  { id: 'professional', name: 'Professional',   period: 'month', priceEnvKey: 'NEXT_PUBLIC_PADDLE_PRICE_PROFESSIONAL'  },
  { id: 'enterprise',   name: 'Enterprise',     period: 'month', priceEnvKey: 'NEXT_PUBLIC_PADDLE_PRICE_ENTERPRISE'    },
];

export function getPaddlePlanById(id: string): PaddlePlan | undefined {
  return PADDLE_PLANS.find((p) => p.id === id);
}

export function getPaddlePriceId(planId: string): string | undefined {
  const plan = getPaddlePlanById(planId);
  if (!plan) return undefined;
  return process.env[plan.priceEnvKey];
}
