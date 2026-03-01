import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { createSupabaseServer } from '@/lib/supabase';

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const next = searchParams.get('next') ?? '/dashboard';

  if (!code) {
    console.error('[auth/callback] Missing code param');
    return NextResponse.redirect(`${origin}/login?error=auth_callback_failed`);
  }

  try {
    const supabase = await createSupabaseServer();
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (error) {
      console.error('[auth/callback] exchangeCodeForSession error:', error.message);
      return NextResponse.redirect(`${origin}/login?error=auth_callback_failed`);
    }

    // Redirect to the originally requested page (or dashboard)
    const redirectUrl = next.startsWith('/') ? `${origin}${next}` : `${origin}/dashboard`;
    return NextResponse.redirect(redirectUrl);
  } catch (err: unknown) {
    console.error('[auth/callback] Unexpected error:', err);
    return NextResponse.redirect(`${origin}/login?error=auth_callback_failed`);
  }
}
