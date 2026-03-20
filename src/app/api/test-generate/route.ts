import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { generateReport } from '@/lib/services/report-generator';
import { sendReportEmail } from '@/lib/services/email';

// Node.js runtime — pdf-lib uses fs.readFileSync for fonts
export const runtime = 'nodejs';

const GUEST_USER_ID = '00000000-0000-0000-0000-000000000000';

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
);

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const email  = searchParams.get('email')  || 'n.nazaruk86@gmail.com';
  const edrpou = searchParams.get('edrpou') || '12345678';

  try {
    // Step 1: Create report row — user_id is null for guest purchases;
    // customer_email lets the report show up in the matching user's dashboard.
    const { data: report, error: insertError } = await supabaseAdmin
      .from('reports')
      .insert({
        edrpou,
        language:       'en',
        status:         'generating',
        user_id:        null,
        customer_email: email,
      })
      .select()
      .single();

    if (insertError) throw insertError;
    console.log('[Test] Report created:', report.id);

    // Step 2: Generate PDF, upload to Storage, update DB → 'ready'
    // Use a placeholder UUID for storage path; DB update filters only on reportId.
    const { pdfUrl, reportData } = await generateReport({
      edrpou,
      language: 'en',
      userId:   GUEST_USER_ID,
      reportId: report.id,
    });
    console.log('[Test] Report generated, PDF URL:', pdfUrl);

    // Step 3: Send report-ready email
    const emailResult = await sendReportEmail({
      to:          email,
      companyName: reportData.companyName,
      edrpou,
      riskScore:   reportData.riskScore,
      riskLevel:   reportData.riskLevel,
      keyFindings: reportData.keyFindings,
      downloadUrl: pdfUrl,
      dashboardUrl: 'http://localhost:3000/dashboard',
    });
    console.log('[Test] Email sent:', emailResult);

    return NextResponse.json({
      success:   true,
      reportId:  report.id,
      pdfUrl,
      emailSent: emailResult.success,
    });
  } catch (error) {
    console.error('[Test] Error:', error);
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
