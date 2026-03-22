'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Shield, LayoutDashboard, FileText, Settings, LogOut } from 'lucide-react';
import { createSupabaseBrowserClient } from '@/lib/supabase-browser';
import { useTranslations } from 'next-intl';

interface SidebarProps {
  userName: string;
  userEmail: string;
}

interface NavItem {
  href: string;
  labelKey: 'dashboard' | 'reports' | 'settings';
  icon: React.ElementType;
}

const NAV_ITEMS: NavItem[] = [
  { href: '/dashboard',          labelKey: 'dashboard', icon: LayoutDashboard },
  { href: '/dashboard/reports',  labelKey: 'reports',   icon: FileText        },
  { href: '/dashboard/settings', labelKey: 'settings',  icon: Settings        },
];

function isActive(href: string, pathname: string): boolean {
  // Exact match for root dashboard; prefix match for sub-routes.
  if (href === '/dashboard') return pathname === '/dashboard';
  return pathname === href || pathname.startsWith(href + '/');
}

export default function Sidebar({ userName, userEmail }: SidebarProps) {
  const pathname = usePathname();
  const router   = useRouter();
  const t        = useTranslations('common');

  const initials = userName.charAt(0).toUpperCase();

  async function handleLogout() {
    const supabase = createSupabaseBrowserClient();
    await supabase.auth.signOut();
    router.push('/');
    router.refresh();
  }

  return (
    <>
      {/* ── Desktop sidebar ────────────────────────────────────────── */}
      <aside
        className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-white border-r border-gray-200 z-30"
        aria-label="Sidebar navigation"
      >
        {/* Logo */}
        <div className="px-6 h-16 flex items-center border-b border-gray-200 shrink-0">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center shadow-sm group-hover:bg-blue-700 transition-colors">
              <Shield className="w-[18px] h-[18px] text-white" strokeWidth={2.5} aria-hidden="true" />
            </div>
            <span className="font-semibold text-[17px] text-gray-900 leading-none">
              DataBridge <span className="text-blue-600">UA</span>
            </span>
          </Link>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-4 py-4 overflow-y-auto" aria-label="Dashboard navigation">
          <ul className="flex flex-col gap-1" role="list">
            {NAV_ITEMS.map(({ href, labelKey, icon: Icon }) => {
              const active = isActive(href, pathname);
              return (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={active ? 'page' : undefined}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                      active
                        ? 'bg-blue-50 text-blue-700'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                    }`}
                  >
                    <Icon className="w-5 h-5 shrink-0" aria-hidden="true" />
                    {t(labelKey)}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* User info + logout */}
        <div className="border-t border-gray-200 p-4 shrink-0">
          <div className="flex items-center gap-3 mb-3 min-w-0">
            <div
              className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center shrink-0"
              aria-hidden="true"
            >
              <span className="text-sm font-semibold text-blue-700">{initials}</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-gray-900 truncate leading-tight">
                {userName}
              </p>
              <p className="text-xs text-gray-500 truncate">{userEmail}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors"
          >
            <LogOut className="w-5 h-5 shrink-0" aria-hidden="true" />
            {t('logout')}
          </button>
        </div>
      </aside>

      {/* ── Mobile bottom nav ───────────────────────────────────────── */}
      <nav
        className="lg:hidden fixed bottom-0 inset-x-0 bg-white border-t border-gray-200 z-50"
        aria-label="Mobile navigation"
      >
        <div className="flex items-center justify-around px-1 py-2">
          {NAV_ITEMS.map(({ href, labelKey, icon: Icon }) => {
            const active = isActive(href, pathname);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? 'page' : undefined}
                className={`flex flex-col items-center gap-1 px-2 py-2 rounded-lg text-[10px] sm:text-xs font-medium transition-colors text-center min-w-0 flex-1 ${
                  active ? 'text-blue-600' : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                <Icon className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span className="truncate w-full text-center leading-tight">{t(labelKey)}</span>
              </Link>
            );
          })}

          <button
            type="button"
            onClick={handleLogout}
            className="flex flex-col items-center gap-1 px-2 py-2 rounded-lg text-[10px] sm:text-xs font-medium text-gray-500 hover:text-gray-700 transition-colors text-center min-w-0 flex-1"
          >
            <LogOut className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span className="truncate w-full text-center leading-tight">{t('logout')}</span>
          </button>
        </div>
      </nav>
    </>
  );
}
