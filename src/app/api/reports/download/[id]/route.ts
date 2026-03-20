import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseServer }      from '@/lib/supabase';
import { getReportDownloadUrl }      from '@/lib/services/supabase-storage';
import type { ApiResponse }          from '@/types';

interface RouteParams { params: Promise<{ id: string }> }

export async function GET(
  req: NextRequest,
  { params }: RouteParams,
): Promise<NextResponse<ApiResponse<{ downloadUrl: string }>> | Response> {
  // Authenticate
  const supabase = await createSupabaseServer();
  const { data: { user }, error: authError } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json(
      { success: false, error: 'Unauthorized' },
      { status: 401 },
    );
  }

  const { id: reportId } = await params;

  if (!reportId) {
    return NextResponse.json(
      { success: false, error: 'Missing report ID' },
      { status: 400 },
    );
  }

  // Fetch report — verify it belongs to this user
  const { data: report, error: dbError } = await supabase
    .from('reports')
    .select('id, user_id, pdf_url, status')
    .eq('id', reportId)
    .eq('user_id', user.id)
    .single();

  if (dbError || !report) {
    return NextResponse.json(
      { success: false, error: 'Report not found' },
      { status: 404 },
    );
  }

  if (report.status !== 'ready') {
    return NextResponse.json(
      { success: false, error: `Report is not ready (status: ${report.status})` },
      { status: 409 },
    );
  }

  // If we have a stored URL, redirect to it directly
  if (report.pdf_url) {
    return NextResponse.redirect(report.pdf_url as string, { status: 302 });
  }

  // Otherwise regenerate a signed URL (original may have expired)
  try {
    const downloadUrl = await getReportDownloadUrl(user.id, reportId);
    return NextResponse.json({ success: true, data: { downloadUrl } });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to generate download URL';
    console.error('[download route]', message);
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 },
    );
  }
}
