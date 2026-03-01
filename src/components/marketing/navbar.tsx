'use client';

import Link from 'next/link';
import { Shield, Menu, X, Search, ArrowRight } from 'lucide-react';
import { useState, useEffect } from 'react';
import { createSupabaseBrowser } from '@/lib/supabase';

const NAV_LINKS = [
  { href: '#features',     label: 'Features' },
  { href: '#how-it-works', label: 'How it Works' },
  { href: '#pricing',      label: 'Pricing' },
] as const;

export default function Navbar() {
  const [open,      setOpen]      = useState(false);
  const [scrolled,  setScrolled]  = useState(false);
  const [authState, setAuthState] = useState<'loading' | 'authenticated' | 'unauthenticated'>('loading');

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const checkUser = async () => {
      try {
        const supabase = createSupabaseBrowser();
        const { data: { user } } = await supabase.auth.getUser();
        setAuthState(user ? 'authenticated' : 'unauthenticated');
      } catch {
        setAuthState('unauthenticated');
      }
    };
    checkUser();
  }, []);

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
          <Link
            href="/"
            className="flex items-center gap-2.5 shrink-0 group"
          >
            <div className="w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center shadow-sm group-hover:bg-brand-700 transition-colors">
              <Shield className="w-[18px] h-[18px] text-white" strokeWidth={2.5} aria-hidden="true" />
            </div>
            <span className="font-display font-bold text-lg text-surface-900 leading-none">
              DataBridge&nbsp;<span className="text-brand-600">UA</span>
            </span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-8">
            {NAV_LINKS.map(({ href, label }) => (
              <a
                key={href}
                href={href}
                className="text-sm font-medium text-surface-500 hover:text-surface-900 transition-colors duration-150"
              >
                {label}
              </a>
            ))}
          </div>

          {/* Desktop CTAs */}
          <div className="hidden md:flex items-center gap-2.5">
            <Link href="/search" className="btn-secondary text-sm py-2 px-4">
              <Search className="w-3.5 h-3.5" aria-hidden="true" />
              Search Company
            </Link>
            {authState === 'authenticated' ? (
              <Link href="/dashboard" className="btn-primary text-sm py-2 px-4">
                Dashboard
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            ) : (
              <>
                <Link href="/login" className="btn-secondary text-sm py-2 px-4">
                  Login
                </Link>
                <Link href="/signup" className="btn-primary text-sm py-2 px-4">
                  Sign Up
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
              <a
                key={href}
                href={href}
                onClick={() => setOpen(false)}
                className="flex items-center px-3 py-2.5 rounded-xl text-sm font-medium text-surface-600 hover:text-brand-600 hover:bg-brand-50 transition-colors"
              >
                {label}
              </a>
            ))}
            <div className="flex flex-col gap-2.5 mt-3 pt-3 border-t border-surface-100">
              <Link href="/search" className="btn-secondary" onClick={() => setOpen(false)}>
                <Search className="w-4 h-4" aria-hidden="true" />
                Search Company
              </Link>
              {authState === 'authenticated' ? (
                <Link href="/dashboard" className="btn-primary" onClick={() => setOpen(false)}>
                  Dashboard
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              ) : (
                <>
                  <Link href="/login" className="btn-secondary" onClick={() => setOpen(false)}>
                    Login
                  </Link>
                  <Link href="/signup" className="btn-primary" onClick={() => setOpen(false)}>
                    Sign Up
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
