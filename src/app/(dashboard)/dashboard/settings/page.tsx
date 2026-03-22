import { redirect } from 'next/navigation';
import type { Metadata } from 'next';
import { createSupabaseServer } from '@/lib/supabase';
import SettingsPageClient, { type ProfileData } from '@/components/dashboard/settings-page';

export const metadata: Metadata = {
  title: 'Settings — DataBridge UA',
};

export default async function SettingsPage() {
  const supabase = await createSupabaseServer();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: raw } = await supabase
    .from('profiles')
    .select('full_name, first_name, last_name, company_name, job_title, default_language, default_report_language, reports_remaining')
    .eq('id', user.id)
    .single();

  const profile: ProfileData = {
    email:                   user.email ?? '',
    full_name:               (raw?.full_name               as string | null) ?? '',
    first_name:              (raw?.first_name              as string | null) ?? '',
    last_name:               (raw?.last_name               as string | null) ?? '',
    company_name:            (raw?.company_name            as string | null) ?? '',
    job_title:               (raw?.job_title               as string | null) ?? '',
    default_language:        (raw?.default_language        as string | null) ?? 'en',
    default_report_language: (raw?.default_report_language as string | null) ?? 'en',
    reports_remaining:       (raw?.reports_remaining       as number | null) ?? 0,
  };

  return <SettingsPageClient profile={profile} />;
}
