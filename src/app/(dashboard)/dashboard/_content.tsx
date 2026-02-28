'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { PlusCircle, Download, ArrowRight, TrendingUp } from 'lucide-react';
import { createSupabaseBrowserClient } from '@/lib/supabase-browser';
import { formatDate } from '@/lib/utils';
import type { RiskLevel } from '@/types';

interface DemoReport {
  id:       string;
  date:     string;
  company:  string;
  edrpou:   string;
  language: 'EN' | 'PL' | 'DE';
  score:    number;
  level:    RiskLevel;
}

const DEMO_REPORTS: DemoReport[] = [
  { id: 'r1', date: '2026-02-28', company: 'PJSC "Ukrnafta"',   edrpou: '00032112', language: 'EN', score:  4, level: 'low'    },
  { id: 'r2', date: '2026-02-27', company: 'JSC "DTEK Energo"', edrpou: '21560766', language: 'DE', score: 35, level: 'medium' },
  { id: 'r3', date: '2026-02-25', company: 'LLC "Nova Poshta"', edrpou: '32945678', language: 'PL', score:  2, level: 'low'    },
];

const LANG_FLAGS: Record<string, string> = { EN: '🇬🇧', PL: '🇵🇱', DE: '🇩🇪' };

const RISK_BADGE_CLASS: Record<RiskLevel, string> = {
  low:      'badge-success',
  medium:   'badge-warning',
  high:     'inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-orange-50 text-orange-600',
  critical: 'badge-danger',
};

const RISK_LABEL: Record<RiskLevel, string> = {
  low: 'Low', medium: 'Medium', high: 'High', critical: 'Critical',
};

export default function DashboardContent() {
  const [userName, setUserName] = useState('Demo User');

  useEffect(() => {
    const supabase = createSupabaseBrowserClient();
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) return;
      const name = (data.user.user_metadata?.full_name as string | undefined)
        ?? data.user.email?.split('@')[0]
        ?? 'User';
      setUserName(name);
    });
  }, []);

  return (
    <div className="max-w-5xl mx-auto space-y-6">

      {/* ── Header ──────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-surface-900">
            Welcome back, {userName}
          </h1>
          <p className="text-sm text-surface-500 mt-0.5">
            Here&apos;s your compliance overview for today.
          </p>
        </div>
        <Link href="/search" className="btn-primary shrink-0">
          <PlusCircle className="w-4 h-4" aria-hidden="true" />
          New Report
        </Link>
      </div>

      {/* ── Stat cards ──────────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="card">
          <p className="text-xs font-semibold text-surface-400 uppercase tracking-widest mb-2">
            Reports Generated
          </p>
          <p className="font-display text-4xl font-bold text-surface-900 leading-none">3</p>
          <div className="flex items-center gap-1 mt-2 text-xs text-success">
            <TrendingUp className="w-3.5 h-3.5" aria-hidden="true" />
            <span>This month</span>
          </div>
        </div>

        <div className="card">
          <p className="text-xs font-semibold text-surface-400 uppercase tracking-widest mb-2">
            Reports Remaining
          </p>
          <p className="font-display text-4xl font-bold text-brand-600 leading-none">7</p>
          <p className="text-xs text-surface-400 mt-2">Out of 10 this month</p>
        </div>

        <div className="card">
          <p className="text-xs font-semibold text-surface-400 uppercase tracking-widest mb-2">
            Current Plan
          </p>
          <div className="mt-1">
            <span className="badge-info text-sm">Starter</span>
          </div>
          <p className="text-xs text-surface-400 mt-2">Renews 28 Mar 2026</p>
        </div>
      </div>

      {/* ── Recent reports table ────────────────────────────── */}
      <div className="bg-white rounded-2xl border border-surface-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-surface-200 flex items-center justify-between">
          <h2 className="font-display text-base font-semibold text-surface-900">Recent Reports</h2>
          <Link
            href="/dashboard/reports"
            className="text-xs text-brand-600 hover:text-brand-700 font-medium inline-flex items-center gap-1"
          >
            View all
            <ArrowRight className="w-3 h-3" aria-hidden="true" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-surface-50 border-b border-surface-200">
                {['Date', 'Company', 'EDRPOU', 'Language', 'Risk Score', 'Status', ''].map(h => (
                  <th
                    key={h}
                    className="px-6 py-3 text-left text-xs font-semibold text-surface-400 uppercase tracking-wider whitespace-nowrap"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-100">
              {DEMO_REPORTS.map(r => (
                <tr key={r.id} className="hover:bg-surface-50 transition-colors">
                  <td className="px-6 py-4 text-surface-500 whitespace-nowrap">
                    {formatDate(r.date)}
                  </td>
                  <td className="px-6 py-4 font-medium text-surface-900 whitespace-nowrap">
                    {r.company}
                  </td>
                  <td className="px-6 py-4 font-mono text-xs text-surface-400">
                    {r.edrpou}
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-base" title={r.language} aria-label={r.language}>
                      {LANG_FLAGS[r.language]}
                    </span>
                    <span className="ml-1.5 text-xs text-surface-400">{r.language}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={RISK_BADGE_CLASS[r.level]}>
                      {r.score} — {RISK_LABEL[r.level]}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="badge-success">Completed</span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button
                      type="button"
                      title="Download PDF"
                      className="btn-secondary py-1.5 px-3 text-xs"
                    >
                      <Download className="w-3.5 h-3.5" aria-hidden="true" />
                      PDF
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── Subscription card ───────────────────────────────── */}
      <div className="card flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-surface-400 uppercase tracking-widest mb-1.5">
            Subscription
          </p>
          <p className="font-display text-lg font-bold text-surface-900">Starter Plan</p>
          <p className="text-sm text-surface-500">10 reports / month · Renews 28 Mar 2026</p>
        </div>
        <Link href="/pricing" className="btn-primary shrink-0">
          Upgrade Plan
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Link>
      </div>

    </div>
  );
}
