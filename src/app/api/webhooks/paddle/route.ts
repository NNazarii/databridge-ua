import { NextRequest, NextResponse, after } from 'next/server';
import crypto from 'crypto';
import { randomUUID } from 'crypto';
import { createSupabaseAdminClient } from '@/lib/supabase';
import { paddle, getPlanByPriceId, PLAN_QUOTAS } from '@/lib/paddle';
import { generateReportAsync } from '@/lib/services/report-generator';

// Full Node.js runtime — required for crypto + Supabase admin client
export const runtime = 'nodejs';

const WEBHOOK_SECRET = process.env.PADDLE_WEBHOOK_SECRET ?? '';

// ── Raw Paddle webhook payload types (snake_case JSON, not SDK types) ─────────

interface PaddleWebhookEvent {
  event_type:  string;
  event_id:    string;
  occurred_at: string;
  data:        Record<string, unknown>;
}

interface PaddleTransactionItem {
  price: { id: string };
}

interface PaddleTransactionData {
  id:               string;
  customer_id:      string | null;
  custom_data:      Record<string, string> | null;
  billing_details?: { email?: string | null };
  items?:           PaddleTransactionItem[];
}

interface PaddleSubscriptionItem {
  price: { id: string };
}

interface PaddleSubscriptionData {
  id:          string;
  status:      string;
  customer_id: string;
  items:       PaddleSubscriptionItem[];
}

// ── HMAC-SHA256 signature verification ────────────────────────────────────────
// Paddle signature header format: "ts=<unix>;h1=<hex>"
// Signed payload: "<ts>:<rawBody>"

function verifySignature(rawBody: string, header: string, secret: string): boolean {
  const parts: Record<string, string> = {};
  for (const segment of header.split(';')) {
    const eq = segment.indexOf('=');
    if (eq > 0) parts[segment.slice(0, eq)] = segment.slice(eq + 1);
  }

  const ts = parts['ts'];
  const h1 = parts['h1'];
  if (!ts || !h1) return false;

  const signed   = `${ts}:${rawBody}`;
  const expected = crypto.createHmac('sha256', secret).update(signed, 'utf8').digest('hex');

  try {
    return crypto.timingSafeEqual(
      Buffer.from(expected, 'hex'),
      Buffer.from(h1,       'hex'),
    );
  } catch {
    return false;
  }
}

// ── Webhook handler ───────────────────────────────────────────────────────────

export async function POST(request: NextRequest): Promise<NextResponse> {
  let rawBody: string;
  try {
    rawBody = await request.text();
  } catch (err) {
    console.error('[paddle/webhook] Failed to read request body:', err);
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }

  const signature = request.headers.get('paddle-signature') ?? '';

  // Demo / local dev: skip verification if secret is not configured
  if (!WEBHOOK_SECRET) {
    console.warn('[paddle/webhook] PADDLE_WEBHOOK_SECRET not set — skipping signature verification');
  } else if (!verifySignature(rawBody, signature, WEBHOOK_SECRET)) {
    console.error('[paddle/webhook] Signature verification failed');
    return NextResponse.json({ error: 'Invalid webhook signature' }, { status: 400 });
  }

  let event: PaddleWebhookEvent;
  try {
    event = JSON.parse(rawBody) as PaddleWebhookEvent;
  } catch (err) {
    console.error('[paddle/webhook] Failed to parse JSON body:', err);
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  try {
    // Admin client — webhooks arrive without user session cookies, so the
    // anon client would be blocked by RLS. Admin client bypasses RLS safely.
    const supabase = createSupabaseAdminClient();

    switch (event.event_type) {

      case 'transaction.completed': {
        const tx         = event.data as unknown as PaddleTransactionData;
        const customData = tx.custom_data ?? {};
        // Treat empty string the same as absent (Paddle checkout sends '' for guests)
        const userId     = customData.userId   || null;
        const edrpou     = customData.edrpou   || null;
        const language   = customData.language || 'en';
        const customerId = tx.customer_id;

        // Debug: log the fields where Paddle puts customer identity
        console.log('[paddle/webhook] billing_details:', JSON.stringify(tx.billing_details));
        console.log('[paddle/webhook] customer_id:', customerId);

        let customerEmail: string | null = null;
        if (customerId) {
          try {
            const customer = await paddle.customers.get(customerId);
            customerEmail = customer.email || null;
            console.log('[paddle/webhook] Customer email from API:', customerEmail);
          } catch (err) {
            console.error('[paddle/webhook] Failed to fetch customer:', err);
          }
        }

        console.log('[paddle/webhook] Extracted email:', customerEmail);
        console.log('[paddle/webhook] transaction.completed — id:', tx.id, '| edrpou:', edrpou, '| userId:', userId ?? 'guest', '| email:', customerEmail);

        // Persist paddle_customer_id on the profile (logged-in users only)
        if (userId && customerId) {
          const { error } = await supabase
            .from('profiles')
            .update({ paddle_customer_id: customerId })
            .eq('id', userId);
          if (error) {
            console.error('[paddle/webhook] Failed to save paddle_customer_id:', error.message);
          }
        }

        if (edrpou) {
          // SCENARIO 1 — logged-in user buys a specific report (edrpou + userId)
          // SCENARIO 2 — guest buys a specific report   (edrpou, no userId)
          // Both: insert a report row and trigger PDF generation + email.
          console.log('[paddle/webhook] Report purchase — edrpou:', edrpou, '| user:', userId ?? 'guest');

          const reportId = randomUUID();
          const { error: insertErr } = await supabase
            .from('reports')
            .insert({
              id:             reportId,
              user_id:        userId,        // null for guests — allowed by schema
              customer_email: customerEmail, // used to surface guest reports in dashboard
              edrpou,
              company_name:   'Generating…',
              language,
              status:         'generating',
            });

          if (insertErr) {
            console.error('[paddle/webhook] Failed to insert report row:', insertErr.message);
          } else if (customerEmail) {
            console.log('[paddle/webhook] Firing report generation — reportId:', reportId);
            after(async () => {
              await generateReportAsync({
                reportId,
                edrpou,
                language,
                userId: userId ?? undefined,  // undefined → 'guest' path in storage
                email:  customerEmail,
              });
            });
          } else {
            console.warn('[paddle/webhook] Report row created but no customer email — cannot send; reportId:', reportId);
          }

        } else {
          // SCENARIO 3 — no edrpou: credit or subscription purchase from pricing page
          if (!customerEmail) {
            console.warn('[paddle/webhook] No email and no edrpou — nothing to do for tx:', tx.id);
            break;
          }

          console.log('[paddle/webhook] Credit purchase — no EDRPOU, adding credit for:', customerEmail);

          // Look up the Supabase auth user by email (bypasses RLS)
          const { data: { users } } = await supabase.auth.admin.listUsers();
          const matchedUser = users?.find(u => u.email === customerEmail) ?? null;

          if (!matchedUser) {
            console.warn('[paddle/webhook] No matching auth user for email:', customerEmail, '— credits not assigned');
            break;
          }

          const priceId = tx.items?.[0]?.price?.id;
          if (priceId === process.env.NEXT_PUBLIC_PADDLE_PRICE_SINGLE_REPORT) {
            // Try RPC first; fall back to fetch-then-update if the function doesn't exist
            const { error: rpcErr } = await supabase
              .rpc('increment_reports', { user_id: matchedUser.id, amount: 1 });

            if (!rpcErr) {
              console.log('[paddle/webhook] +1 credit (via RPC) for:', customerEmail);
            } else {
              console.warn('[paddle/webhook] RPC increment_reports failed, using fallback:', rpcErr.message);
              const { data: profile } = await supabase
                .from('profiles')
                .select('reports_remaining')
                .eq('id', matchedUser.id)
                .single<{ reports_remaining: number }>();

              const { error: updateErr } = await supabase
                .from('profiles')
                .update({ reports_remaining: (profile?.reports_remaining || 0) + 1 })
                .eq('id', matchedUser.id);

              if (updateErr) {
                console.error('[paddle/webhook] Failed to add report credit (fallback):', updateErr.message);
              } else {
                console.log('[paddle/webhook] +1 credit (fallback) for:', customerEmail);
              }
            }
          }
          // Subscription plans (starter / professional / enterprise) are handled
          // by subscription.created — no action needed here for those price IDs.
        }
        break;
      }

      case 'subscription.created': {
        const sub      = event.data as unknown as PaddleSubscriptionData;
        const priceId  = sub.items[0]?.price?.id ?? '';
        const planName = getPlanByPriceId(priceId);
        const quota    = PLAN_QUOTAS[planName] ?? 0;

        console.log('[paddle/webhook] subscription.created — id:', sub.id, '| plan:', planName);

        const { data: profile, error: findErr } = await supabase
          .from('profiles')
          .select('id')
          .eq('paddle_customer_id', sub.customer_id)
          .single<{ id: string }>();

        if (findErr || !profile) {
          console.error('[paddle/webhook] Profile not found for customer_id:', sub.customer_id, findErr?.message);
          break;
        }

        const [updateErr, insertErr] = await Promise.all([
          supabase
            .from('profiles')
            .update({ plan: planName, reports_remaining: quota })
            .eq('id', profile.id)
            .then((r) => r.error),
          supabase
            .from('subscriptions')
            .insert({
              user_id:                profile.id,
              paddle_subscription_id: sub.id,
              plan:                   planName,
              status:                 'active',
            })
            .then((r) => r.error),
        ]);

        if (updateErr) console.error('[paddle/webhook] Failed to update profile plan:', updateErr.message);
        if (insertErr) console.error('[paddle/webhook] Failed to insert subscription:', insertErr.message);
        break;
      }

      case 'subscription.updated': {
        const sub      = event.data as unknown as PaddleSubscriptionData;
        const priceId  = sub.items[0]?.price?.id ?? '';
        const planName = getPlanByPriceId(priceId);

        console.log('[paddle/webhook] subscription.updated — id:', sub.id, '| status:', sub.status);

        const { error } = await supabase
          .from('subscriptions')
          .update({ status: sub.status, plan: planName })
          .eq('paddle_subscription_id', sub.id);

        if (error) console.error('[paddle/webhook] Failed to update subscription:', error.message);
        break;
      }

      case 'subscription.canceled': {
        const sub = event.data as unknown as PaddleSubscriptionData;

        console.log('[paddle/webhook] subscription.canceled — id:', sub.id);

        const { data: existingSub, error: findErr } = await supabase
          .from('subscriptions')
          .select('user_id')
          .eq('paddle_subscription_id', sub.id)
          .single<{ user_id: string }>();

        if (findErr || !existingSub) {
          console.error('[paddle/webhook] Subscription not found:', sub.id, findErr?.message);
          break;
        }

        const [profileErr, subErr] = await Promise.all([
          supabase
            .from('profiles')
            .update({ plan: 'free', reports_remaining: 0 })
            .eq('id', existingSub.user_id)
            .then((r) => r.error),
          supabase
            .from('subscriptions')
            .update({ status: 'canceled' })
            .eq('paddle_subscription_id', sub.id)
            .then((r) => r.error),
        ]);

        if (profileErr) console.error('[paddle/webhook] Failed to downgrade profile:', profileErr.message);
        if (subErr)     console.error('[paddle/webhook] Failed to cancel subscription:', subErr.message);
        break;
      }

      default:
        console.log('[paddle/webhook] Unhandled event type:', event.event_type);
    }
  } catch (err) {
    console.error('[paddle/webhook] Unhandled error processing event:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }

  return NextResponse.json({ received: true }, { status: 200 });
}
