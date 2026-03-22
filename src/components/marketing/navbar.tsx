'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Shield, Menu, X, ArrowRight, LogOut,
  LayoutDashboard, FileText, Settings,
} from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { createSupabaseBrowserClient } from '@/lib/supabase-browser';
import { useTranslations, useLocale } from 'next-intl';
import LanguageSwitcher from '@/components/language-switcher';

interface UserInfo {
  name:             string;
  email:            string;
  initials:         string;
  reportsRemaining: number;
}

function getInitials(name: string, email: string): string {
  const trimmed = name.trim();
  if (trimmed) {
    const parts = trimmed.split(/\s+/);
    if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    return trimmed.slice(0, 2).toUpperCase();
  }
  return email.slice(0, 2).toUpperCase();
}

export default function Navbar() {
  const t = useTranslations('common');
  const locale = useLocale();
  const pathname = usePathname();
  const [open,         setOpen]         = useState(false);
  const [scrolled,     setScrolled]     = useState(false);
  const [authState,    setAuthState]    = useState<'loading' | 'authenticated' | 'unauthenticated'>('loading');
  const [userInfo,     setUserInfo]     = useState<UserInfo | null>(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Use translation keys for nav links
  const NAV_LINKS = [
    { href: '/#features',     label: t('features')       },
    { href: '/#how-it-works', label: t('howItWorks')     },
    { href: '/pricing',       label: t('pricing')        },
    { href: '/search',        label: t('searchCompany')  },
  ] as const;

  // Scroll shadow
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => { setOpen(false); setDropdownOpen(false); }, [pathname]);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handler(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // Auth + profile fetch
  useEffect(() => {
    const supabase = createSupabaseBrowserClient();
    (async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) { setAuthState('unauthenticated'); return; }

        const { data: profile } = await supabase
          .from('profiles')
          .select('full_name, reports_remaining')
          .eq('id', user.id)
          .single<{ full_name: string | null; reports_remaining: number }>();

        const name =
          profile?.full_name?.trim() ||
          (user.user_metadata?.full_name as string | undefined)?.trim() ||
          user.email?.split('@')[0] ||
          '';

        setUserInfo({
          name,
          email:            user.email ?? '',
          initials:         getInitials(name, user.email ?? ''),
          reportsRemaining: profile?.reports_remaining ?? 0,
        });
        setAuthState('authenticated');
      } catch {
        setAuthState('unauthenticated');
      }
    })();
  }, []);

  async function handleSignOut() {
    const supabase = createSupabaseBrowserClient();
    await supabase.auth.signOut();
    window.location.href = '/';
  }

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-shadow duration-300 ${
        scrolled
          ? 'bg-white/90 backdrop-blur-xl shadow-sm border-b border-surface-200/80'
          : 'bg-white/70 backdrop-blur-lg border-b border-transparent'
      }`}
    >
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 shrink-0 group">
            <div className="w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center shadow-sm group-hover:bg-brand-700 transition-colors">
              <Shield className="w-[18px] h-[18px] text-white" strokeWidth={2.5} aria-hidden="true" />
            </div>
            <span className="font-display font-bold text-lg text-surface-900 leading-none">
              DataBridge&nbsp;<span className="text-brand-600">UA</span>
            </span>
          </Link>

          {/* Desktop nav links */}
          <div className="hidden md:flex items-center gap-7">
            {NAV_LINKS.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className="text-sm font-medium text-surface-500 hover:text-surface-900 transition-colors duration-150"
              >
                {label}
              </Link>
            ))}
          </div>

          {/* Desktop right — auth state */}
          <div className="hidden md:flex items-center gap-2.5">
            {/* Language switcher */}
            <LanguageSwitcher currentLocale={locale} />

            {authState === 'loading' ? (
              // Avoid flash — render a transparent placeholder matching the unauthenticated size
              <div className="flex items-center gap-2.5" aria-hidden="true">
                <div className="w-[72px] h-8 rounded-xl bg-surface-100 animate-pulse" />
                <div className="w-[80px] h-8 rounded-xl bg-surface-100 animate-pulse" />
              </div>
            ) : authState === 'authenticated' && userInfo ? (
              <div className="flex items-center gap-3">
                {/* Credits badge */}
                {userInfo.reportsRemaining > 0 && (
                  <span className="text-xs font-semibold bg-brand-50 text-brand-700 border border-brand-200 px-2.5 py-1 rounded-full">
                    {userInfo.reportsRemaining} {t('credits')}
                  </span>
                )}

                {/* Avatar + dropdown */}
                <div className="relative" ref={dropdownRef}>
                  <button
                    type="button"
                    onClick={() => setDropdownOpen(v => !v)}
                    aria-expanded={dropdownOpen}
                    aria-label="Account menu"
                    className="w-9 h-9 rounded-full bg-brand-600 hover:bg-brand-700 text-white text-sm font-bold flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                  >
                    {userInfo.initials}
                  </button>

                  {dropdownOpen && (
                    <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl border border-surface-200 shadow-xl py-1 z-50 animate-fade-in">
                      {/* User info */}
                      <div className="px-4 py-3 border-b border-surface-100">
                        <p className="text-sm font-semibold text-surface-900 truncate">{userInfo.name || 'Account'}</p>
                        <p className="text-xs text-surface-400 truncate mt-0.5">{userInfo.email}</p>
                      </div>

                      {/* Nav items */}
                      <div className="py-1">
                        <Link
                          href="/dashboard"
                          className="flex items-center gap-2.5 px-4 py-2 text-sm text-surface-700 hover:bg-surface-50 transition-colors"
                          onClick={() => setDropdownOpen(false)}
                        >
                          <LayoutDashboard className="w-4 h-4 text-surface-400" aria-hidden="true" />
                          {t('dashboard')}
                        </Link>
                        <Link
                          href="/dashboard/reports"
                          className="flex items-center gap-2.5 px-4 py-2 text-sm text-surface-700 hover:bg-surface-50 transition-colors"
                          onClick={() => setDropdownOpen(false)}
                        >
                          <FileText className="w-4 h-4 text-surface-400" aria-hidden="true" />
                          {t('reports')}
                        </Link>
                        <Link
                          href="/dashboard/settings"
                          className="flex items-center gap-2.5 px-4 py-2 text-sm text-surface-700 hover:bg-surface-50 transition-colors"
                          onClick={() => setDropdownOpen(false)}
                        >
                          <Settings className="w-4 h-4 text-surface-400" aria-hidden="true" />
                          {t('settings')}
                        </Link>
                      </div>

                      {/* Sign out */}
                      <div className="border-t border-surface-100 py-1">
                        <button
                          type="button"
                          onClick={handleSignOut}
                          className="flex items-center gap-2.5 w-full px-4 py-2 text-sm text-danger hover:bg-danger-bg transition-colors"
                        >
                          <LogOut className="w-4 h-4" aria-hidden="true" />
                          {t('logout')}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <>
                <Link href="/login" className="btn-secondary text-sm py-2 px-4">
                  {t('login')}
                </Link>
                <Link href="/signup" className="btn-primary text-sm py-2 px-4">
                  {t('signUp')}
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              </>
            )}
          </div>

          {/* Mobile hamburger */}
          <button
            className="md:hidden p-2 -mr-2 rounded-lg text-surface-500 hover:text-surface-900 hover:bg-surface-100 transition-colors"
            onClick={() => setOpen(v => !v)}
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
          >
            {open
              ? <X    className="w-5 h-5" aria-hidden="true" />
              : <Menu className="w-5 h-5" aria-hidden="true" />
            }
          </button>
        </div>

        {/* Mobile panel */}
        {open && (
          <div className="md:hidden border-t border-surface-100 py-4 pb-6 flex flex-col gap-1 animate-slide-up">
            {NAV_LINKS.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                onClick={() => setOpen(false)}
                className="flex items-center px-3 py-2.5 rounded-xl text-sm font-medium text-surface-600 hover:text-brand-600 hover:bg-brand-50 transition-colors"
              >
                {label}
              </Link>
            ))}

            <div className="flex flex-col gap-2.5 mt-3 pt-3 border-t border-surface-100">
              {/* Language switcher in mobile menu */}
              <div className="px-3 py-1">
                <LanguageSwitcher currentLocale={locale} compact={false} />
              </div>

              {authState === 'authenticated' && userInfo ? (
                <>
                  {/* User info */}
                  <div className="flex items-center gap-3 px-3 py-2">
                    <div className="w-8 h-8 rounded-full bg-brand-600 text-white text-xs font-bold flex items-center justify-center shrink-0">
                      {userInfo.initials}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-surface-900 truncate">{userInfo.name || 'Account'}</p>
                      <p className="text-xs text-surface-400 truncate">{userInfo.email}</p>
                    </div>
                    {userInfo.reportsRemaining > 0 && (
                      <span className="ml-auto text-xs font-semibold bg-brand-50 text-brand-700 border border-brand-200 px-2 py-0.5 rounded-full shrink-0">
                        {userInfo.reportsRemaining}
                      </span>
                    )}
                  </div>
                  <Link
                    href="/dashboard"
                    className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-surface-700 hover:bg-surface-100 transition-colors"
                    onClick={() => setOpen(false)}
                  >
                    <LayoutDashboard className="w-4 h-4 text-surface-400" aria-hidden="true" />
                    {t('dashboard')}
                  </Link>
                  <Link
                    href="/dashboard/reports"
                    className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-surface-700 hover:bg-surface-100 transition-colors"
                    onClick={() => setOpen(false)}
                  >
                    <FileText className="w-4 h-4 text-surface-400" aria-hidden="true" />
                    {t('reports')}
                  </Link>
                  <button
                    type="button"
                    onClick={() => { setOpen(false); handleSignOut(); }}
                    className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-danger hover:bg-danger-bg transition-colors"
                  >
                    <LogOut className="w-4 h-4" aria-hidden="true" />
                    {t('logout')}
                  </button>
                </>
              ) : authState !== 'loading' ? (
                <>
                  <Link href="/login"  className="btn-secondary" onClick={() => setOpen(false)}>{t('login')}</Link>
                  <Link href="/signup" className="btn-primary"   onClick={() => setOpen(false)}>
                    {t('signUp')}
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                </>
              ) : null}
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
