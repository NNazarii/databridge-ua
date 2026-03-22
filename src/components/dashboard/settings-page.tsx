'use client';

import { useState, useTransition, useEffect } from 'react';
import { createSupabaseBrowserClient } from '@/lib/supabase-browser';
import { useRouter } from 'next/navigation';
import { useTranslations, useLocale } from 'next-intl';
import { locales, localeNames, localeFlags } from '@/i18n/config';
import { setLocaleCookie } from '@/lib/locale';

// ── Types ───────────────────────────────────────────────────────────────────

export interface ProfileData {
  email:                   string;
  full_name:               string;
  first_name:              string;
  last_name:               string;
  company_name:            string;
  job_title:               string;
  default_language:        string; // interface / UI language
  default_report_language: string; // PDF report language
  reports_remaining:       number;
}

type Tab = 'profile' | 'security' | 'billing';

const REPORT_LANGUAGES = [
  { value: 'en', label: 'English' },
  { value: 'uk', label: 'Ukrainian' },
  { value: 'de', label: 'Deutsch' },
  { value: 'pl', label: 'Polski' },
];

// ── Inline field component ──────────────────────────────────────────────────

function Field({
  label,
  children,
  hint,
}: {
  label: string;
  children: React.ReactNode;
  hint?: string;
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      {children}
      {hint && <p className="mt-1 text-xs text-gray-400">{hint}</p>}
    </div>
  );
}

function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={
        'w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 ' +
        'focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent ' +
        'disabled:bg-gray-50 disabled:text-gray-400 ' +
        (props.className ?? '')
      }
    />
  );
}

function SelectEl(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      {...props}
      className={
        'w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 bg-white ' +
        'focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent ' +
        (props.className ?? '')
      }
    />
  );
}

// ── Profile Tab ─────────────────────────────────────────────────────────────

function ProfileTab({ profile }: { profile: ProfileData }) {
  const t = useTranslations('settings');
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const currentLocale = useLocale();

  const [form, setForm] = useState({
    first_name:              profile.first_name,
    last_name:               profile.last_name,
    company_name:            profile.company_name,
    job_title:               profile.job_title,
    default_report_language: profile.default_report_language || currentLocale,
    interface_language:      currentLocale,
  });
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');
  // Shows the auto-sync note after interface language changes
  const [syncNote, setSyncNote] = useState(false);
  const syncNoteTimer = useState<ReturnType<typeof setTimeout> | null>(null);

  // Sync dropdowns when header switcher changes locale (triggers page refresh → new currentLocale)
  useEffect(() => {
    setForm((f) => ({
      ...f,
      interface_language:      currentLocale,
      // Auto-update report language only if it was in sync with the old interface language
      default_report_language: f.default_report_language === f.interface_language
        ? currentLocale
        : f.default_report_language,
    }));
  }, [currentLocale]);

  function set(field: keyof typeof form) {
    return (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setForm((f) => ({ ...f, [field]: e.target.value }));
  }

  function handleInterfaceLangChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const newLang = e.target.value;
    // Sync report language to match interface language
    setForm((f) => ({
      ...f,
      interface_language:      newLang,
      default_report_language: newLang,
    }));
    // Show note, auto-hide after 4 s
    setSyncNote(true);
    if (syncNoteTimer[0]) clearTimeout(syncNoteTimer[0]);
    syncNoteTimer[0] = setTimeout(() => setSyncNote(false), 4000);
  }

  function handleReportLangChange(e: React.ChangeEvent<HTMLSelectElement>) {
    // Manual override — clear the sync note
    setSyncNote(false);
    setForm((f) => ({ ...f, default_report_language: e.target.value }));
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setStatus('saving');
    setErrorMsg('');

    const interfaceChanged = form.interface_language !== currentLocale;

    // Update locale cookie immediately if interface language changed
    if (interfaceChanged) {
      setLocaleCookie(form.interface_language);
    }

    const res = await fetch('/api/user/profile', {
      method:  'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({
        first_name:              form.first_name,
        last_name:               form.last_name,
        company_name:            form.company_name,
        job_title:               form.job_title,
        default_language:        form.interface_language,
        default_report_language: form.default_report_language,
      }),
    });

    if (res.ok) {
      setStatus('saved');
      if (interfaceChanged) {
        // Full refresh so next-intl picks up new locale from cookie
        startTransition(() => router.refresh());
      }
      setTimeout(() => setStatus('idle'), 3000);
    } else {
      const body = await res.json().catch(() => ({})) as { error?: string };
      setErrorMsg(body.error ?? 'Failed to save changes.');
      setStatus('error');
    }
  }

  return (
    <form onSubmit={handleSave} className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label={t('firstName')}>
          <Input
            value={form.first_name}
            onChange={set('first_name')}
            placeholder="Jane"
            autoComplete="given-name"
          />
        </Field>
        <Field label={t('lastName')}>
          <Input
            value={form.last_name}
            onChange={set('last_name')}
            placeholder="Smith"
            autoComplete="family-name"
          />
        </Field>
      </div>

      <Field label={t('email')} hint={t('emailChangeNote')}>
        <Input value={profile.email} disabled readOnly />
      </Field>

      <Field label={t('companyName')}>
        <Input
          value={form.company_name}
          onChange={set('company_name')}
          placeholder="Acme Corp"
          autoComplete="organization"
        />
      </Field>

      <Field label={t('jobTitle')}>
        <Input
          value={form.job_title}
          onChange={set('job_title')}
          placeholder={t('jobTitlePlaceholder')}
          autoComplete="organization-title"
        />
      </Field>

      {/* Interface language — drives locale cookie; syncs report language on change */}
      <Field label={t('interfaceLanguage')} hint={t('interfaceLanguageNote')}>
        <SelectEl value={form.interface_language} onChange={handleInterfaceLangChange}>
          {locales.map((locale) => (
            <option key={locale} value={locale}>
              {localeFlags[locale]} {localeNames[locale]}
            </option>
          ))}
        </SelectEl>
      </Field>

      {/* Report language — independent after manual change */}
      <Field label={t('defaultLanguage')}>
        <SelectEl value={form.default_report_language} onChange={handleReportLangChange}>
          {REPORT_LANGUAGES.map((l) => (
            <option key={l.value} value={l.value}>{l.label}</option>
          ))}
        </SelectEl>
        {syncNote && (
          <p className="mt-1.5 text-xs text-brand-600 font-medium animate-fade-in">
            ✓ {t('reportLanguageAutoUpdated')}
          </p>
        )}
      </Field>

      <div className="flex items-center gap-4 pt-2">
        <button
          type="submit"
          disabled={status === 'saving' || isPending}
          className="px-5 py-2 bg-brand-500 hover:bg-brand-600 text-white text-sm font-semibold rounded-lg transition-colors disabled:opacity-50"
        >
          {status === 'saving' ? t('saving') : t('saveChanges')}
        </button>
        {status === 'saved' && (
          <span className="text-sm text-green-600 font-medium">{t('saved')}</span>
        )}
        {status === 'error' && (
          <span className="text-sm text-red-600">{errorMsg}</span>
        )}
      </div>
    </form>
  );
}

// ── Security Tab ────────────────────────────────────────────────────────────

function SecurityTab() {
  const t = useTranslations('settings');
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [emailStatus, setEmailStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [emailError, setEmailError] = useState('');

  const [signOutStatus, setSignOutStatus] = useState<'idle' | 'pending' | 'done'>('idle');

  async function handlePasswordReset(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setEmailStatus('sending');
    setEmailError('');

    const supabase = createSupabaseBrowserClient();
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/auth/reset-password`,
    });

    if (error) {
      setEmailError(error.message);
      setEmailStatus('error');
    } else {
      setEmailStatus('sent');
    }
  }

  async function handleSignOutAll() {
    setSignOutStatus('pending');
    const supabase = createSupabaseBrowserClient();
    await supabase.auth.signOut({ scope: 'global' });
    setSignOutStatus('done');
    router.push('/login');
  }

  return (
    <div className="space-y-8">

      {/* Change password */}
      <div>
        <h3 className="text-sm font-semibold text-gray-900 mb-1">{t('changePassword')}</h3>
        <p className="text-sm text-gray-500 mb-4">
          {t('changePasswordDesc')}
        </p>
        <form onSubmit={handlePasswordReset} className="flex gap-3 max-w-sm">
          <Input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="your@email.com"
            required
            autoComplete="email"
          />
          <button
            type="submit"
            disabled={emailStatus === 'sending' || emailStatus === 'sent'}
            className="px-4 py-2 bg-brand-500 hover:bg-brand-600 text-white text-sm font-semibold rounded-lg transition-colors disabled:opacity-50 whitespace-nowrap"
          >
            {emailStatus === 'sending' ? t('sending') : emailStatus === 'sent' ? t('sent') : t('sendLink')}
          </button>
        </form>
        {emailStatus === 'sent' && (
          <p className="mt-2 text-sm text-green-600">{t('checkInbox')}</p>
        )}
        {emailStatus === 'error' && (
          <p className="mt-2 text-sm text-red-600">{emailError}</p>
        )}
      </div>

      {/* Sign out all devices */}
      <div className="border-t border-gray-100 pt-6">
        <h3 className="text-sm font-semibold text-gray-900 mb-1">{t('signOutAll')}</h3>
        <p className="text-sm text-gray-500 mb-4">
          {t('signOutAllDesc')}
        </p>
        <button
          type="button"
          onClick={handleSignOutAll}
          disabled={signOutStatus === 'pending'}
          className="px-5 py-2 border border-red-300 text-red-600 hover:bg-red-50 text-sm font-semibold rounded-lg transition-colors disabled:opacity-50"
        >
          {signOutStatus === 'pending' ? t('signingOut') : t('signOutAll')}
        </button>
      </div>

    </div>
  );
}

// ── Billing Tab ─────────────────────────────────────────────────────────────

function BillingTab({ reportsRemaining }: { reportsRemaining: number }) {
  const t = useTranslations('settings');
  const MAX_FREE = 3;
  const usedPct = Math.min(100, Math.round(((MAX_FREE - Math.min(reportsRemaining, MAX_FREE)) / MAX_FREE) * 100));

  return (
    <div className="space-y-6">

      {/* Current plan */}
      <div>
        <h3 className="text-sm font-semibold text-gray-900 mb-3">{t('currentPlan')}</h3>
        <div className="border border-gray-200 rounded-xl p-5 flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-gray-900">{t('freePlan')}</p>
            <p className="text-xs text-gray-500 mt-0.5">
              {t('creditsRemaining', { count: reportsRemaining })}
            </p>
          </div>
          <a
            href="/pricing"
            className="px-4 py-2 bg-brand-500 hover:bg-brand-600 text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap"
          >
            {t('upgradePlan')}
          </a>
        </div>
      </div>

      {/* Usage bar */}
      <div>
        <div className="flex justify-between text-xs text-gray-500 mb-1.5">
          <span>{t('usageThisPeriod')}</span>
          <span>{MAX_FREE - Math.min(reportsRemaining, MAX_FREE)} / {MAX_FREE} {t('used')}</span>
        </div>
        <div className="w-full bg-gray-100 rounded-full h-2">
          <div
            className="bg-brand-500 h-2 rounded-full transition-all"
            style={{ width: `${usedPct}%` }}
          />
        </div>
      </div>

      {/* Payment history placeholder */}
      <div className="border-t border-gray-100 pt-6">
        <h3 className="text-sm font-semibold text-gray-900 mb-3">{t('paymentHistory')}</h3>
        <div className="text-sm text-gray-400 border border-dashed border-gray-200 rounded-xl p-8 text-center">
          {t('noPaymentsYet')}
        </div>
      </div>

    </div>
  );
}

// ── Root ────────────────────────────────────────────────────────────────────

export default function SettingsPageClient({ profile }: { profile: ProfileData }) {
  const t = useTranslations('settings');
  const [tab, setTab] = useState<Tab>('profile');

  const TABS: { id: Tab; label: string }[] = [
    { id: 'profile',  label: t('profile')  },
    { id: 'security', label: t('security') },
    { id: 'billing',  label: t('billing')  },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">{t('title')}</h1>
        <p className="mt-1 text-sm text-gray-500">{t('subtitle')}</p>
      </div>

      {/* Tab bar */}
      <div className="flex gap-0.5 sm:gap-1 border-b border-gray-200 overflow-x-auto scrollbar-none">
        {TABS.map((tb) => (
          <button
            key={tb.id}
            type="button"
            onClick={() => setTab(tb.id)}
            className={
              'px-3 sm:px-4 py-2.5 text-sm font-medium transition-colors border-b-2 -mb-px whitespace-nowrap shrink-0 ' +
              (tab === tb.id
                ? 'border-brand-500 text-brand-600'
                : 'border-transparent text-gray-500 hover:text-gray-700')
            }
          >
            {tb.label}
          </button>
        ))}
      </div>

      {/* Tab panel */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        {tab === 'profile'  && <ProfileTab  profile={profile} />}
        {tab === 'security' && <SecurityTab />}
        {tab === 'billing'  && <BillingTab  reportsRemaining={profile.reports_remaining} />}
      </div>
    </div>
  );
}
