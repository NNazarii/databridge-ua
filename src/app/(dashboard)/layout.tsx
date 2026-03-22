import { redirect } from 'next/navigation';
import { createSupabaseServer } from '@/lib/supabase';
import Sidebar from '@/components/dashboard/sidebar';
import type { ReactNode } from 'react';

interface ProfileRow {
  full_name: string;
}

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const supabase = await createSupabaseServer();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  // Fetch profile for display name (best-effort — no throw on missing row)
  const { data: profileData } = await supabase
    .from('profiles')
    .select('full_name')
    .eq('id', user.id)
    .single();

  const profile = profileData as ProfileRow | null;

  // Fallback chain: profiles.full_name → user_metadata → email prefix → "User"
  const userName =
    profile?.full_name?.trim() ||
    (user.user_metadata?.full_name as string | undefined)?.trim() ||
    user.email?.split('@')[0] ||
    'User';

  const userEmail = user.email ?? '';

  return (
    <div className="min-h-screen bg-gray-50 pt-16">
      <Sidebar userName={userName} userEmail={userEmail} />

      <div className="lg:pl-64 pb-20 lg:pb-0">
        <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
