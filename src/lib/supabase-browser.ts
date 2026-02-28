import { createBrowserClient } from '@supabase/ssr';

/**
 * Browser-safe Supabase client.
 * Safe to import in 'use client' components — has NO dependency on next/headers.
 */
export function createSupabaseBrowserClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  );
}
