import { createBrowserClient, createServerClient } from '@supabase/ssr';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

// ── Browser Client ──────────────────────────────────────────
// Safe to import in 'use client' components.
// No top-level next/headers dependency in this file.

export function createSupabaseBrowser() {
  return createBrowserClient(supabaseUrl, supabaseAnonKey);
}

// ── Server Client ───────────────────────────────────────────
// For Server Components and Route Handlers.
// cookies() is imported dynamically to keep next/headers out of
// the client bundle (static import at top-level would break
// 'use client' components that import createSupabaseBrowser).

export async function createSupabaseServer() {
  const { cookies } = await import('next/headers');
  const cookieStore = await cookies();

  return createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options),
          );
        } catch {
          // setAll called from a Server Component — safe to ignore.
          // Session cookie mutations are handled by the proxy middleware.
        }
      },
    },
  });
}

// ── Admin Client ────────────────────────────────────────────
// Server-only. Bypasses RLS. Use only in trusted server contexts
// (webhooks, migrations, admin API routes).

export function createSupabaseAdminClient() {
  return createClient(supabaseUrl, supabaseServiceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
