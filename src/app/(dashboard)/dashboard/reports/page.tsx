import { redirect } from 'next/navigation';
import type { Metadata } from 'next';
import { createSupabaseServer } from '@/lib/supabase';
import ReportsPageClient, { type Report } from '@/components/dashboard/reports-page';

export const metadata: Metadata = {
  title: 'Reports — DataBridge UA',
};

export default async function ReportsPage() {
  const supabase = await createSupabaseServer();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  // Fetch all reports owned by this user OR purchased as a guest with matching email
  const { data: raw } = await supabase
    .from('reports')
    .select(
      'id, user_id, edrpou, company_name, language, status, risk_score, risk_level, pdf_url, customer_email, created_at, completed_at',
    )
    .or(`user_id.eq.${user.id},customer_email.eq.${user.email ?? ''}`)
    .order('created_at', { ascending: false });

  const reports: Report[] = (raw ?? []).map((r) => ({
    id:             r.id,
    user_id:        r.user_id        as string | null,
    edrpou:         r.edrpou         as string,
    company_name:   (r.company_name  as string | null) ?? (r.edrpou as string),
    language:       ((r.language     as string | null) ?? 'en').toLowerCase(),
    status:         (r.status        as Report['status']),
    risk_score:     r.risk_score     as number | null,
    risk_level:     r.risk_level     as string | null,
    pdf_url:        r.pdf_url        as string | null,
    customer_email: r.customer_email as string | null,
    created_at:     r.created_at     as string,
    completed_at:   r.completed_at   as string | null,
  }));

  return <ReportsPageClient reports={reports} userEmail={user.email ?? ''} />;
}
