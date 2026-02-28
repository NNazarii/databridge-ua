'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import {
  Shield,
  LayoutDashboard,
  FileText,
  Settings,
  LogOut,
} from 'lucide-react';
import { createSupabaseBrowserClient } from '@/lib/supabase-browser';
import type { ReactNode } from 'react';

interface NavItem {
  href:  string;
  label: string;
  icon:  React.ElementType;
}

const NAV_ITEMS: NavItem[] = [
  { href: '/dashboard',          label: 'Dashboard', icon: LayoutDashboard },
  { href: '/dashboard/reports',  label: 'Reports',   icon: FileText },
  { href: '/dashboard/settings', label: 'Settings',  icon: Settings },
];

interface AuthUser { name: string; email: string; initials: string }

const DEMO_USER: AuthUser = {
  name:     'Demo User',
  email:    'demo@databridge.eu',
  initials: 'D',
};

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const router   = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<AuthUser>(DEMO_USER);

  useEffect(() => {
    const supabase = createSupabaseBrowserClient();
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) return;
      const fullName = (data.user.user_metadata?.full_name as string | undefined)
        ?? data.user.email?.split('@')[0]
        ?? 'User';
      const email = data.user.email ?? '';
      setUser({
        name:     fullName,
        email,
        initials: fullName.charAt(0).toUpperCase(),
      });
    });
  }, []);

  async function handleLogout() {
    const supabase = createSupabaseBrowserClient();
    await supabase.auth.signOut();
    router.push('/');
    router.refresh();
  }

  function NavLink({ item }: { item: NavItem }) {
    const Icon    = item.icon;
    const active  = pathname === item.href;
    return (
      <Link
        href={item.href}
        className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
          active
            ? 'bg-brand-50 text-brand-700'
            : 'text-surface-500 hover:bg-surface-100 hover:text-surface-900'
        }`}
      >
        <Icon className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
        {item.label}
      </Link>
    );
  }

  return (
    <div className="flex min-h-screen bg-surface-50">

      {/* ── Desktop sidebar ─────────────────────────────────── */}
      <aside className="hidden lg:flex flex-col w-60 bg-white border-r border-surface-200 fixed inset-y-0 left-0 z-30">

        {/* Logo */}
        <div className="px-5 h-16 flex items-center border-b border-surface-200 shrink-0">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center shadow-sm group-hover:bg-brand-700 transition-colors">
              <Shield className="w-[18px] h-[18px] text-white" strokeWidth={2.5} aria-hidden="true" />
            </div>
            <span className="font-display font-bold text-[17px] text-surface-900 leading-none">
              DataBridge <span className="text-brand-600">UA</span>
            </span>
          </Link>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 overflow-y-auto" aria-label="Dashboard navigation">
          <ul className="flex flex-col gap-0.5">
            {NAV_ITEMS.map(item => (
              <li key={item.href}><NavLink item={item} /></li>
            ))}
          </ul>
        </nav>

        {/* Divider + user info + logout */}
        <div className="border-t border-surface-200 p-3 shrink-0">
          <div className="flex items-center gap-3 px-2 py-2 mb-1 min-w-0">
            <div className="w-8 h-8 rounded-full bg-brand-100 flex items-center justify-center shrink-0">
              <span className="text-sm font-bold text-brand-700">{user.initials}</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-surface-900 truncate leading-tight">{user.name}</p>
              <p className="text-xs text-surface-400 truncate">{user.email}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm text-surface-500 hover:bg-surface-100 hover:text-surface-900 transition-colors"
          >
            <LogOut className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
            Log out
          </button>
        </div>
      </aside>

      {/* ── Main content ────────────────────────────────────── */}
      <div className="flex-1 lg:ml-60 flex flex-col min-h-screen">
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 pb-24 lg:pb-8">
          {children}
        </main>
      </div>

      {/* ── Mobile bottom nav ───────────────────────────────── */}
      <nav
        className="lg:hidden fixed bottom-0 inset-x-0 bg-white border-t border-surface-200 z-30 safe-area-bottom"
        aria-label="Mobile navigation"
      >
        <div className="flex items-center justify-around px-2 py-2">
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className={`flex flex-col items-center gap-1 px-4 py-2 rounded-xl text-xs font-medium transition-colors ${
                  active ? 'text-brand-700 bg-brand-50' : 'text-surface-400 hover:text-surface-700'
                }`}
              >
                <Icon className="w-5 h-5" aria-hidden="true" />
                {label}
              </Link>
            );
          })}
          <button
            type="button"
            onClick={handleLogout}
            className="flex flex-col items-center gap-1 px-4 py-2 rounded-xl text-xs font-medium text-surface-400 hover:text-surface-700 transition-colors"
          >
            <LogOut className="w-5 h-5" aria-hidden="true" />
            Logout
          </button>
        </div>
      </nav>
    </div>
  );
}
