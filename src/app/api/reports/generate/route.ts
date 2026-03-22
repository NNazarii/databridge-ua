import { NextRequest, NextResponse, after } from 'next/server';
import { randomUUID } from 'crypto';
import { GenerateReportSchema } from '@/lib/schemas';
import { generateReport } from '@/lib/services/report-generator';
import { sendReportEmail } from '@/lib/services/email';
import { createSupabaseServer, createSupabaseAdminClient } from '@/lib/supabase';
import type { ApiResponse } from '@/types';

// Node.js runtime required — generateReportAsync reads font files via fs
export const runtime = 'nodejs';

interface GenerateResult {
  reportId: string;
  status:   'generating';
}

export async function POST(
  req: NextRequest,
): Promise<NextResponse<ApiResponse<GenerateResult>>> {
  // Authenticate
  const supabase = await createSupabaseServer();
  const { data: { user }, error: authError } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  // Parse + validate body
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ success: false, error: 'Invalid JSON body' }, { status: 400 });
  }

  const parsed = GenerateReportSchema.safeParse(body);
  if (!parsed.success) {
    const message = parsed.error.issues[0]?.message ?? 'Invalid request';
    return NextResponse.json({ success: false, error: message }, { status: 422 });
  }

  const { edrpou, language } = parsed.data;

  // Quota check
  const { data: profile, error: profileErr } = await supabase
    .from('profiles')
    .select('reports_remaining')
    .eq('id', user.id)
    .single<{ reports_remaining: number }>();

  if (profileErr || !profile) {
    return NextResponse.json({ success: false, error: 'Profile not found' }, { status: 404 });
  }

  if (profile.reports_remaining <= 0) {
    return NextResponse.json(
      { success: false, error: 'Report quota exhausted. Please upgrade your plan.' },
      { status: 403 },
    );
  }

  // Decrement quota atomically before inserting the report row
  const { error: decrementErr } = await supabase
    .from('profiles')
    .update({ reports_remaining: profile.reports_remaining - 1 })
    .eq('id', user.id);

  if (decrementErr) {
    console.error('[reports/generate] Failed to decrement quota:', decrementErr.message);
    return NextResponse.json({ success: false, error: 'Failed to update quota' }, { status: 500 });
  }

  // Insert report row (status: 'generating')
  const reportId = randomUUID();
  const { error: insertErr } = await supabase
    .from('reports')
    .insert({ id: reportId, user_id: user.id, edrpou, language, status: 'generating' });

  if (insertErr) {
    console.error('[reports/generate] Failed to insert report row:', insertErr.message);
    // Refund the quota on insert failure
    await supabase
      .from('profiles')
      .update({ reports_remaining: profile.reports_remaining })
      .eq('id', user.id);
    return NextResponse.json({ success: false, error: 'Failed to create report' }, { status: 500 });
  }

  console.log('[reports/generate] Report queued — reportId:', reportId, '| edrpou:', edrpou);

  const response = NextResponse.json({ success: true, data: { reportId, status: 'generating' as const } });

  // after() keeps the serverless function alive after the response is sent —
  // required on Vercel where void fire-and-forget is killed immediately.
  const supabaseAdmin = createSupabaseAdminClient();
  after(async () => {
    try {
      const { reportData } = await generateReport({ edrpou, language, userId: user.id, reportId });

      if (user.email) {
        await sendReportEmail({
          to:           user.email,
          companyName:  reportData.companyName,
          edrpou:       reportData.edrpou,
          riskScore:    reportData.riskScore,
          riskLevel:    reportData.riskLevel as 'low' | 'medium' | 'high' | 'critical',
          keyFindings:  reportData.keyFindings,
          downloadUrl:  `${process.env.NEXT_PUBLIC_APP_URL ?? ''}/api/reports/download/${reportId}`,
          dashboardUrl: `${process.env.NEXT_PUBLIC_APP_URL ?? ''}/dashboard`,
        });
      }

      console.log('[reports/generate] Report completed:', reportId);
    } catch (err) {
      console.error('[reports/generate] Generation failed:', err);
      await supabaseAdmin
        .from('reports')
        .update({ status: 'failed' })
        .eq('id', reportId);
    }
  });

  return response;
}
