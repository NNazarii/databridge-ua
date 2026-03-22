'use client';

import Link from 'next/link';
import { Shield, Github, Linkedin, Twitter } from 'lucide-react';
import { useTranslations } from 'next-intl';

const COMPLIANCE_BADGE_COLORS = [
  'bg-brand-500/10 text-brand-300 ring-brand-500/25',
  'bg-success/10 text-emerald-400 ring-success/25',
] as const;

const SOCIAL_LINKS = [
  { href: 'https://github.com', icon: Github,   label: 'GitHub' },
  { href: 'https://linkedin.com', icon: Linkedin, label: 'LinkedIn' },
  { href: 'https://twitter.com',  icon: Twitter,  label: 'Twitter' },
] as const;

export default function Footer() {
  const t = useTranslations('footer');

  const tCommon = useTranslations('common');

  const COMPLIANCE_BADGES = [
    { labelKey: 'gdprBadge' as const, color: COMPLIANCE_BADGE_COLORS[0] },
    { labelKey: 'csdddBadge' as const, color: COMPLIANCE_BADGE_COLORS[1] },
  ];

  const PRODUCT_LINKS = [
    { href: '/search',        label: t('searchCompanies') },
    { href: '/pricing',       label: tCommon('pricing') },
    { href: '/#features',     label: tCommon('features') },
    { href: '/#how-it-works', label: tCommon('howItWorks') },
    { href: '/api-docs',      label: t('apiDocs') },
  ];

  const LEGAL_LINKS = [
    { href: '/privacy', label: t('privacy') },
    { href: '/terms',   label: t('terms')   },
    { href: '/cookies', label: t('cookies') },
    { href: '/gdpr',    label: t('gdpr')    },
  ] as const;

  const COMPANY_LINKS = [
    { href: '/about',   label: t('about')   },
    { href: '/contact', label: t('contact') },
    { href: '/blog',    label: t('blog')    },
  ] as const;

  return (
    <footer className="bg-surface-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-10">

        {/* Main grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-10 pb-12 border-b border-surface-800">

          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <Link href="/" className="inline-flex items-center gap-2.5 mb-5">
              <div className="w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center">
                <Shield className="w-[18px] h-[18px] text-white" strokeWidth={2.5} aria-hidden="true" />
              </div>
              <span className="font-display font-bold text-white text-lg">
                DataBridge&nbsp;<span className="text-brand-400">UA</span>
              </span>
            </Link>

            <p className="text-sm leading-relaxed text-surface-500 max-w-[16rem] mb-6">
              {t('description')}
            </p>

            {/* Compliance badges */}
            <div className="flex flex-wrap gap-2 mb-6">
              {COMPLIANCE_BADGES.map(({ labelKey, color }) => (
                <span
                  key={labelKey}
                  className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ring-1 ${color}`}
                >
                  {t(labelKey)}
                </span>
              ))}
            </div>

            {/* Social */}
            <div className="flex gap-3">
              {SOCIAL_LINKS.map(({ href, icon: Icon, label }) => (
                <a
                  key={href}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="w-8 h-8 rounded-lg bg-surface-800 hover:bg-surface-700 flex items-center justify-center text-surface-400 hover:text-surface-200 transition-colors"
                >
                  <Icon className="w-4 h-4" aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>

          {/* Product */}
          <div>
            <h4 className="text-xs font-semibold text-surface-300 uppercase tracking-widest mb-5">
              {t('product')}
            </h4>
            <ul className="flex flex-col gap-3">
              {PRODUCT_LINKS.map(({ href, label }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="text-sm text-surface-500 hover:text-surface-200 transition-colors"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className="text-xs font-semibold text-surface-300 uppercase tracking-widest mb-5">
              {t('legal')}
            </h4>
            <ul className="flex flex-col gap-3">
              {LEGAL_LINKS.map(({ href, label }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="text-sm text-surface-500 hover:text-surface-200 transition-colors"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div>
            <h4 className="text-xs font-semibold text-surface-300 uppercase tracking-widest mb-5">
              {t('company')}
            </h4>
            <ul className="flex flex-col gap-3">
              {COMPANY_LINKS.map(({ href, label }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="text-sm text-surface-500 hover:text-surface-200 transition-colors"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom row */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-surface-600">
            {t('allRights')}
          </p>
          <p className="text-xs text-surface-600 text-center sm:text-right max-w-sm">
            {t('dataDisclaimer')}
          </p>
        </div>
      </div>
    </footer>
  );
}
