import { NextRequest, NextResponse } from 'next/server';
import { CheckoutSchema } from '@/lib/schemas';
import { paddle, getPaddlePlanById, getPaddlePriceId } from '@/lib/paddle';
import type { ApiResponse } from '@/types';

interface CheckoutResult { checkoutUrl: string }

const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';

export async function POST(
  req: NextRequest,
): Promise<NextResponse<ApiResponse<CheckoutResult>>> {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ success: false, error: 'Invalid JSON body' }, { status: 400 });
  }

  const parsed = CheckoutSchema.safeParse(body);
  if (!parsed.success) {
    const message = parsed.error.issues[0]?.message ?? 'Invalid request';
    return NextResponse.json({ success: false, error: message }, { status: 422 });
  }

  const { planId, edrpou, language } = parsed.data;

  const plan = getPaddlePlanById(planId);
  if (!plan) {
    return NextResponse.json({ success: false, error: 'Plan not found' }, { status: 404 });
  }

  // Enterprise: no self-serve checkout — direct to sales contact
  if (planId === 'enterprise') {
    return NextResponse.json({
      success: true,
      data: { checkoutUrl: '/contact?plan=enterprise' },
    });
  }

  const priceId = getPaddlePriceId(planId);

  // Demo mode: Paddle price ID not configured → return mock redirect
  if (!priceId) {
    const qs = new URLSearchParams({ demo_checkout: '1', plan: planId });
    if (edrpou) qs.set('edrpou', edrpou);
    return NextResponse.json({
      success: true,
      data: { checkoutUrl: `/search?${qs.toString()}` },
    });
  }

  // Production: create Paddle transaction and return hosted checkout URL
  try {
    const customData: Record<string, string> = { planId };
    if (edrpou)   customData.edrpou   = edrpou;
    if (language) customData.language = language;

    const transaction = await paddle.transactions.create({
      items: [{ priceId, quantity: 1 }],
      checkout: { url: `${APP_URL}/dashboard?checkout_success=1` },
      customData,
    });

    const checkoutUrl = transaction.checkout?.url;
    if (!checkoutUrl) {
      return NextResponse.json(
        { success: false, error: 'Failed to create checkout session' },
        { status: 500 },
      );
    }

    return NextResponse.json({ success: true, data: { checkoutUrl } });
  } catch (err) {
    console.error('[checkout] Paddle error:', err);
    return NextResponse.json(
      { success: false, error: 'Payment service unavailable' },
      { status: 503 },
    );
  }
}
