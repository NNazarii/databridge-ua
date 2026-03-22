'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';
import { createSupabaseBrowser } from '@/lib/supabase';
import { useTranslations } from 'next-intl';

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

export default function SignupPage() {
  const t = useTranslations('auth');
  const tCommon = useTranslations('common');
  const [fullName, setFullName] = useState('');
  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [company,  setCompany]  = useState('');
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState('');
  const [success,  setSuccess]  = useState(false);

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    if (!fullName.trim()) { setError('Full name is required.'); return; }
    if (!email.trim())    { setError('Email is required.'); return; }
    if (password.length < 6) { setError('Password must be at least 6 characters.'); return; }

    setLoading(true);
    try {
      const supabase = createSupabaseBrowser();
      const { error: authError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: fullName.trim(), company: company.trim() },
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      });
      if (authError) throw authError;
      setSuccess(true);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Registration failed. Please try again.';
      console.error('[signup] signUp error:', message);
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleSignup() {
    setError('');
    setLoading(true);
    try {
      const supabase = createSupabaseBrowser();
      const { error: authError } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: `${window.location.origin}/auth/callback` },
      });
      if (authError) throw authError;
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Google sign-in failed.';
      console.error('[signup] signInWithOAuth error:', message);
      setError(message);
      setLoading(false);
    }
  }

  if (success) {
    return (
      <div className="bg-white rounded-2xl shadow-sm border border-surface-200 px-8 py-12 text-center">
        <div className="flex justify-center mb-5">
          <CheckCircle2 className="w-14 h-14 text-green-500" strokeWidth={1.5} aria-hidden="true" />
        </div>
        <h2 className="font-display text-xl font-bold text-surface-900 mb-2">{t('checkEmail')}</h2>
        <p className="text-sm text-surface-500 leading-relaxed mb-6">
          {t('emailSentTo')}{' '}
          <strong className="text-surface-700">{email}</strong>.
          {' '}{t('clickToActivate')}
        </p>
        <Link href="/login" className="btn-primary w-full justify-center py-3">
          {t('backToLogin')}
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-surface-200 px-8 py-10">
      <h1 className="font-display text-2xl font-bold text-surface-900 text-center mb-1">
        {t('createAccount')}
      </h1>
      <p className="text-sm text-surface-500 text-center mb-7">
        {t('joinTeams')}
      </p>

      {/* Error */}
      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 bg-red-50 border border-red-200 rounded-xl px-4 py-3 mb-5 text-sm text-red-600"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          {error}
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSignup} className="space-y-4" noValidate>
        <div>
          <label htmlFor="fullName" className="block text-sm font-medium text-surface-700 mb-1.5">
            {t('fullName')} <span className="text-red-500" aria-hidden="true">*</span>
          </label>
          <input
            id="fullName"
            type="text"
            autoComplete="name"
            required
            value={fullName}
            onChange={e => setFullName(e.target.value)}
            className="input-field"
            placeholder={t('fullNamePlaceholder')}
          />
        </div>

        <div>
          <label htmlFor="email" className="block text-sm font-medium text-surface-700 mb-1.5">
            {t('workEmail')} <span className="text-red-500" aria-hidden="true">*</span>
          </label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={e => setEmail(e.target.value)}
            className="input-field"
            placeholder={t('emailPlaceholder')}
          />
        </div>

        <div>
          <label htmlFor="password" className="block text-sm font-medium text-surface-700 mb-1.5">
            {t('passwordLabel')}
            <span className="text-red-500" aria-hidden="true"> *</span>
          </label>
          <input
            id="password"
            type="password"
            autoComplete="new-password"
            required
            minLength={6}
            value={password}
            onChange={e => setPassword(e.target.value)}
            className="input-field"
            placeholder={t('passwordPlaceholder')}
          />
        </div>

        <div>
          <label htmlFor="company" className="block text-sm font-medium text-surface-700 mb-1.5">
            {t('companyOptional')}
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

        <button
          type="submit"
          disabled={loading}
          className="btn-primary w-full py-3 mt-2 gap-2"
        >
          {loading && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
          {loading ? t('creatingAccount') : t('signUpFree')}
        </button>
      </form>

      {/* Divider */}
      <div className="relative my-6">
        <div className="absolute inset-0 flex items-center" aria-hidden="true">
          <div className="w-full border-t border-surface-200" />
        </div>
        <div className="relative flex justify-center">
          <span className="bg-white px-3 text-xs text-surface-400">{t('orContinueWith')}</span>
        </div>
      </div>

      <button
        type="button"
        onClick={handleGoogleSignup}
        disabled={loading}
        className="btn-secondary w-full py-3 gap-3"
      >
        <GoogleIcon />
        {t('continueWithGoogle')}
      </button>

      <p className="text-center text-sm text-surface-500 mt-7">
        {t('hasAccountSignIn')}{' '}
        <Link href="/login" className="text-brand-600 hover:text-brand-700 font-semibold">
          {tCommon('login')}
        </Link>
      </p>
    </div>
  );
}
