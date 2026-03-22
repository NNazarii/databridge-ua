import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createSupabaseServer } from '@/lib/supabase';

const LOCALES = ['en', 'uk', 'de', 'pl'] as const;

const patchSchema = z.object({
  first_name:             z.string().max(100).optional(),
  last_name:              z.string().max(100).optional(),
  company_name:           z.string().max(200).optional(),
  job_title:              z.string().max(100).optional(),
  default_language:       z.enum(LOCALES).optional(),
  default_report_language:z.enum(LOCALES).optional(),
});

export async function PATCH(request: Request) {
  const supabase = await createSupabaseServer();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? 'Invalid input' }, { status: 422 });
  }

  const updates = parsed.data;

  // Derive full_name from first/last if provided
  const fullNameParts = [
    updates.first_name ?? '',
    updates.last_name  ?? '',
  ].filter(Boolean);
  const full_name = fullNameParts.length > 0 ? fullNameParts.join(' ') : undefined;

  const { error } = await supabase
    .from('profiles')
    .update({ ...updates, ...(full_name !== undefined ? { full_name } : {}) })
    .eq('id', user.id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
