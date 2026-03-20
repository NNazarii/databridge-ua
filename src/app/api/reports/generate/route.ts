import { NextRequest, NextResponse } from 'next/server';
import { randomUUID } from 'crypto';
import { GenerateReportSchema } from '@/lib/schemas';
import { generateReportAsync } from '@/lib/services/report-generator';
import { createSupabaseServer } from '@/lib/supabase';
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

  // Fire-and-forget — generate PDF, upload, update DB, send email
  const email = user.email ?? '';
  void generateReportAsync({ reportId, edrpou, language, userId: user.id, email });

  console.log('[reports/generate] Report queued — reportId:', reportId, '| edrpou:', edrpou);

  return NextResponse.json({ success: true, data: { reportId, status: 'generating' } });
}
