'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Shield, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';
import { RegisterSchema } from '@/lib/schemas';
import { createSupabaseBrowserClient } from '@/lib/supabase-browser';

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05" />
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
    </svg>
  );
}

export default function SignupForm() {
  const [fullName, setFullName] = useState('');
  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [company,  setCompany]  = useState('');
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState('');
  const [success,  setSuccess]  = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    const parsed = RegisterSchema.safeParse({ fullName, email, password, company: company || undefined });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Invalid input');
      return;
    }

    setLoading(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const { error: authError } = await supabase.auth.signUp({
        email:    parsed.data.email,
        password: parsed.data.password,
        options: {
          data: {
            full_name: parsed.data.fullName,
            company:   parsed.data.company ?? '',
          },
        },
      });
      if (authError) throw authError;
      setSuccess(true);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleSignIn() {
    setError('');
    setLoading(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const { error: authError } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: `${window.location.origin}/dashboard` },
      });
      if (authError) throw authError;
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Google sign-in failed.');
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-md animate-fade-in">
      <div className="bg-white rounded-2xl shadow-sm border border-surface-200 px-8 py-10">

        {/* Logo */}
        <Link href="/" className="flex items-center justify-center gap-2.5 mb-8">
          <div className="w-9 h-9 bg-brand-600 rounded-xl flex items-center justify-center shadow-sm">
            <Shield className="w-5 h-5 text-white" strokeWidth={2.5} aria-hidden="true" />
          </div>
          <span className="font-display font-bold text-xl text-surface-900">
            DataBridge&nbsp;<span className="text-brand-600">UA</span>
          </span>
        </Link>

        {success ? (
          /* Success state */
          <div className="text-center py-4">
            <div className="flex justify-center mb-5">
              <CheckCircle2 className="w-14 h-14 text-success" strokeWidth={1.5} />
            </div>
            <h2 className="font-display text-xl font-bold text-surface-900 mb-2">Check your inbox</h2>
            <p className="text-sm text-surface-500 leading-relaxed mb-6">
              We sent a confirmation link to{' '}
              <strong className="text-surface-700">{email}</strong>.
              Click it to activate your account.
            </p>
            <Link href="/login" className="btn-primary w-full justify-center py-3">
              Go to Sign In
            </Link>
          </div>
        ) : (
          <>
            <h1 className="font-display text-2xl font-bold text-surface-900 text-center mb-1">
              Create your account
            </h1>
            <p className="text-sm text-surface-500 text-center mb-7">
              Start verifying Ukrainian companies today
            </p>

            {/* Error */}
            {error && (
              <div className="flex items-start gap-2.5 bg-danger-bg border border-danger/20 rounded-xl px-4 py-3 mb-5 text-sm text-danger">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                {error}
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div>
                <label htmlFor="fullName" className="block text-sm font-medium text-surface-700 mb-1.5">
                  Full name
                </label>
                <input
                  id="fullName"
                  type="text"
                  autoComplete="name"
                  required
                  value={fullName}
                  onChange={e => setFullName(e.target.value)}
                  className="input-field"
                  placeholder="Jane Smith"
                />
              </div>

              <div>
                <label htmlFor="email" className="block text-sm font-medium text-surface-700 mb-1.5">
                  Work email
                </label>
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="input-field"
                  placeholder="you@company.com"
                />
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-medium text-surface-700 mb-1.5">
                  Password <span className="text-surface-400 font-normal">(min. 8 characters)</span>
                </label>
                <input
                  id="password"
                  type="password"
                  autoComplete="new-password"
                  required
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="input-field"
                  placeholder="••••••••"
                />
              </div>

              <div>
                <label htmlFor="company" className="block text-sm font-medium text-surface-700 mb-1.5">
                  Company <span className="text-surface-400 font-normal">(optional)</span>
                </label>
                <input
                  id="company"
                  type="text"
                  autoComplete="organization"
                  value={company}
                  onChange={e => setCompany(e.target.value)}
                  className="input-field"
                  placeholder="Acme GmbH"
                />
              </div>

              <button type="submit" disabled={loading} className="btn-primary w-full py-3 mt-2">
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                {loading ? 'Creating account…' : 'Create Account'}
              </button>
            </form>

            {/* Divider */}
            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center" aria-hidden="true">
                <div className="w-full border-t border-surface-200" />
              </div>
              <div className="relative flex justify-center">
                <span className="bg-white px-3 text-xs text-surface-400">or continue with</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={loading}
              className="btn-secondary w-full py-3 gap-3"
            >
              <GoogleIcon />
              Continue with Google
            </button>

            <p className="text-center text-sm text-surface-500 mt-7">
              Already have an account?{' '}
              <Link href="/login" className="text-brand-600 hover:text-brand-700 font-semibold">
                Log in
              </Link>
            </p>
          </>
        )}
      </div>
    </div>
  );
}
