import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { locales, type Locale } from '@/i18n/config';
import { createSupabaseServer } from '@/lib/supabase';

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({})) as {
    locale?: string;
    updateReportLanguage?: boolean;
  };
  const locale = body.locale as Locale | undefined;

  if (!locale || !(locales as readonly string[]).includes(locale)) {
    return NextResponse.json({ error: 'Invalid locale' }, { status: 400 });
  }

  const cookieStore = await cookies();
  cookieStore.set('locale', locale, {
    path: '/',
    maxAge: 60 * 60 * 24 * 365,
    sameSite: 'lax',
  });

  // Best-effort: update user profile if authenticated
  try {
    const supabase = await createSupabaseServer();
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const update: Record<string, string> = { default_language: locale };
      // When the header switcher changes language, report language follows
      if (body.updateReportLanguage) {
        update.default_report_language = locale;
      }
      await supabase.from('profiles').update(update).eq('id', user.id);
    }
  } catch {
    // Not critical
  }

  return NextResponse.json({ success: true });
}
