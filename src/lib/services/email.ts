import { Resend } from 'resend';
import {
  reportReadyEmailHTML,
  paymentConfirmationEmailHTML,
} from '@/lib/services/email-templates';

const resend = new Resend(process.env.RESEND_API_KEY);

const FROM = process.env.EMAIL_FROM ?? 'DataBridge UA <onboarding@resend.dev>';

// ── Types ─────────────────────────────────────────────────────

export interface SendReportEmailParams {
  to:           string;
  companyName:  string;
  edrpou:       string;
  riskScore:    number;
  riskLevel:    'low' | 'medium' | 'high' | 'critical';
  keyFindings:  string[];
  downloadUrl:  string;
  dashboardUrl: string;
}

export interface SendResult {
  success:    boolean;
  messageId?: string;
  error?:     string;
}

// ── Report Ready Email ────────────────────────────────────────

export async function sendReportEmail(params: SendReportEmailParams): Promise<SendResult> {
  console.log(`[email] Sending report email to ${params.to} — ${params.companyName} (${params.edrpou})`);

  try {
    const { data, error } = await resend.emails.send({
      from:    FROM,
      to:      params.to,
      subject: `Compliance Report Ready: ${params.companyName} (EDRPOU: ${params.edrpou})`,
      html:    reportReadyEmailHTML(params),
    });

    if (error) {
      console.error('[email] Resend API error:', error);
      return { success: false, error: error.message };
    }

    console.log(`[email] Report email sent — messageId: ${data?.id}`);
    return { success: true, messageId: data?.id };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    console.error('[email] sendReportEmail threw:', message);
    return { success: false, error: message };
  }
}

// ── Payment Confirmation Email ────────────────────────────────

export interface SendPaymentConfirmationParams {
  to:       string;
  planName: string;
  amount:   string;
}

export async function sendPaymentConfirmation(
  params: SendPaymentConfirmationParams,
): Promise<SendResult> {
  console.log(`[email] Sending payment confirmation to ${params.to} — plan: ${params.planName}`);

  try {
    const { data, error } = await resend.emails.send({
      from:    FROM,
      to:      params.to,
      subject: `Payment Confirmed — Welcome to DataBridge UA ${params.planName}!`,
      html:    paymentConfirmationEmailHTML({
        planName: params.planName,
        amount:   params.amount,
      }),
    });

    if (error) {
      console.error('[email] Resend API error:', error);
      return { success: false, error: error.message };
    }

    console.log(`[email] Payment confirmation sent — messageId: ${data?.id}`);
    return { success: true, messageId: data?.id };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    console.error('[email] sendPaymentConfirmation threw:', message);
    return { success: false, error: message };
  }
}
