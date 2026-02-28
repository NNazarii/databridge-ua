import { NextRequest, NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe';
import type Stripe from 'stripe';

const WEBHOOK_SECRET = process.env.STRIPE_WEBHOOK_SECRET;

export async function POST(req: NextRequest): Promise<NextResponse> {
  const rawBody   = await req.text();
  const signature = req.headers.get('stripe-signature') ?? '';

  // Demo mode: secret not configured → skip verification and acknowledge
  if (!WEBHOOK_SECRET) {
    console.warn('[stripe/webhook] STRIPE_WEBHOOK_SECRET not set — demo mode, skipping verification');
    return NextResponse.json({ received: true });
  }

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(rawBody, signature, WEBHOOK_SECRET);
  } catch (err) {
    console.error('[stripe/webhook] Signature verification failed:', err);
    return NextResponse.json({ error: 'Invalid webhook signature' }, { status: 400 });
  }

  switch (event.type) {
    case 'checkout.session.completed': {
      const session = event.data.object as Stripe.Checkout.Session;
      console.log(
        '[stripe/webhook] checkout.session.completed — session:', session.id,
        '| plan:', session.metadata?.planId,
        '| edrpou:', session.metadata?.edrpou ?? 'n/a',
      );
      // TODO(task-23): provision report quota / subscription in Supabase
      break;
    }

    case 'customer.subscription.updated': {
      const sub = event.data.object as Stripe.Subscription;
      console.log(
        '[stripe/webhook] subscription.updated — id:', sub.id,
        '| status:', sub.status,
      );
      // TODO(task-23): sync plan & status to users table in Supabase
      break;
    }

    case 'customer.subscription.deleted': {
      const sub = event.data.object as Stripe.Subscription;
      console.log('[stripe/webhook] subscription.deleted — id:', sub.id);
      // TODO(task-23): downgrade user to free plan in Supabase
      break;
    }

    case 'invoice.payment_failed': {
      const invoice = event.data.object as Stripe.Invoice;
      console.log(
        '[stripe/webhook] invoice.payment_failed — id:', invoice.id ?? 'unknown',
        '| customer:', invoice.customer,
      );
      // TODO(task-23): notify user via Resend; mark account as past-due in Supabase
      break;
    }

    default:
      console.log('[stripe/webhook] Unhandled event type:', event.type);
  }

  return NextResponse.json({ received: true });
}
