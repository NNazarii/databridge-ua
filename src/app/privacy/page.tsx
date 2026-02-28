import Navbar from '@/components/marketing/navbar';
import Footer from '@/components/marketing/footer';
import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: 'Privacy Policy — DataBridge UA',
  description: 'How DataBridge UA collects, uses, and protects your personal data.',
};

const UPDATED      = 'February 28, 2026';
const PRIVACY_EMAIL = 'privacy@yourdomain.com';

function H2({ children }: { children: ReactNode }) {
  return (
    <h2 className="font-display text-xl font-bold text-surface-900 mt-10 mb-4 pb-2 border-b border-surface-200">
      {children}
    </h2>
  );
}

function P({ children }: { children: ReactNode }) {
  return <p className="text-surface-600 text-sm leading-relaxed mb-3">{children}</p>;
}

function UL({ items }: { items: string[] }) {
  return (
    <ul className="list-disc pl-5 space-y-1.5 text-sm text-surface-600 mb-3">
      {items.map((item, i) => <li key={i}>{item}</li>)}
    </ul>
  );
}

export default function PrivacyPolicy() {
  return (
    <>
      <Navbar />
      <main className="bg-white pt-24 pb-24">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* Page header */}
          <div className="mb-12">
            <p className="text-sm font-semibold text-brand-600 uppercase tracking-widest mb-3">Legal</p>
            <h1 className="font-display text-4xl sm:text-5xl font-bold text-surface-900 mb-4">
              Privacy Policy
            </h1>
            <p className="text-surface-400 text-sm">Last updated: {UPDATED}</p>
          </div>

          {/* 1 */}
          <H2>1. Introduction</H2>
          <P>
            DataBridge UA (&ldquo;the Service&rdquo;) is a B2B SaaS platform that generates automated
            compliance verification reports about Ukrainian companies using publicly available
            open-registry data. The Service is operated by{' '}
            <strong className="text-surface-800">ФОП Назарук Назарій Богданович</strong>, a sole
            proprietor registered in Lviv, Ukraine (&ldquo;we&rdquo;, &ldquo;us&rdquo;, &ldquo;our&rdquo;).
          </P>
          <P>
            This Privacy Policy explains what personal data we collect from users (&ldquo;you&rdquo;),
            how we use it, and what rights you have under the General Data Protection Regulation
            (GDPR) and applicable Ukrainian data-protection law. Company data retrieved from Ukrainian
            open registries (EDR, NACP, OpenProcurement) is public information and does not constitute
            personal data of our users under this policy.
          </P>

          {/* 2 */}
          <H2>2. Data We Collect</H2>
          <P>
            <strong className="text-surface-800">Account data</strong> — when you register: full name,
            email address, and optionally your company name. Required to provide the Service.
          </P>
          <P>
            <strong className="text-surface-800">Payment data</strong> — payments are processed by
            Stripe, Inc. We receive only a Stripe customer ID and the last four digits of your card.
            We never store full card numbers, CVV codes, or bank account details on our servers.
          </P>
          <P>
            <strong className="text-surface-800">Usage data</strong> — search queries (company name or
            EDRPOU code) are logged in anonymised form for abuse prevention and service improvement.
            Queries are not linked to individual user accounts in any analytics store.
          </P>
          <P>
            <strong className="text-surface-800">Company data</strong> — information about Ukrainian
            companies (ownership, financials, court records, sanctions) is retrieved from public
            Ukrainian open registries. This is not personal data of our users.
          </P>

          {/* 3 */}
          <H2>3. Legal Basis for Processing (GDPR Article 6)</H2>
          <UL items={[
            'Contract performance (Art. 6(1)(b)) — processing account and payment data to deliver the Service.',
            'Legitimate interest (Art. 6(1)(f)) — anonymised usage analytics, fraud detection, and security monitoring.',
            'Legal obligation (Art. 6(1)(c)) — retaining payment records as required by applicable tax and accounting law.',
            'Consent (Art. 6(1)(a)) — marketing emails, if you opt in. You may withdraw consent at any time without penalty.',
          ]} />

          {/* 4 */}
          <H2>4. How We Use Your Data</H2>
          <UL items={[
            'Create and manage your account.',
            'Process payments and deliver compliance reports.',
            'Send transactional emails: report delivery, billing receipts, account notifications.',
            'Improve and secure the Service through anonymised usage analysis.',
          ]} />

          {/* 5 */}
          <H2>5. Data Sharing</H2>
          <P>We share personal data only with the following sub-processors, under data-processing agreements:</P>
          <UL items={[
            'Stripe, Inc. — payment processing. Stripe is PCI-DSS Level 1 certified.',
            'Supabase, Inc. — cloud database and authentication, hosted in the EU (Ireland, AWS eu-west-1).',
            'Resend, Inc. — transactional email delivery.',
            'Anthropic PBC (Claude API) — AI-assisted report analysis. Only publicly available company data is sent; no personal data of our users is transmitted to Anthropic.',
          ]} />
          <P>
            We <strong className="text-surface-800">never sell, rent, trade, or otherwise disclose</strong> your
            personal data to third parties for their own marketing or commercial purposes.
          </P>

          {/* 6 */}
          <H2>6. Data Retention</H2>
          <UL items={[
            'Account data — retained while your account is active, plus 30 days after account deletion to allow recovery.',
            'Generated reports — stored for 12 months from the generation date, then permanently deleted.',
            'Payment records — retained for the period required by applicable Ukrainian accounting and tax law (currently 5 years).',
            'Anonymised usage logs — retained for up to 12 months, then aggregated or deleted.',
          ]} />

          {/* 7 */}
          <H2>7. Your Rights Under GDPR</H2>
          <P>If you are in the European Economic Area, you have the following rights:</P>
          <UL items={[
            'Access (Art. 15) — request a copy of your personal data we hold.',
            'Rectification (Art. 16) — correct inaccurate or incomplete data.',
            'Erasure (Art. 17) — request deletion of your data ("right to be forgotten").',
            'Portability (Art. 20) — receive your data in a machine-readable format.',
            'Restriction (Art. 18) — ask us to pause processing in certain circumstances.',
            'Objection (Art. 21) — object to processing based on legitimate interest.',
            'Withdraw consent — for any consent-based processing, at any time without penalty.',
          ]} />
          <P>
            To exercise any of these rights, email{' '}
            <a href={`mailto:${PRIVACY_EMAIL}`} className="text-brand-600 hover:underline">
              {PRIVACY_EMAIL}
            </a>. We will respond within 30 days. You also have the right to lodge a complaint with
            your local data-protection supervisory authority.
          </P>

          {/* 8 */}
          <H2>8. International Data Transfers</H2>
          <P>
            Our primary database is hosted by Supabase in the EU (Ireland). Where data is transferred
            outside the EEA — for example Stripe and Anthropic in the United States — we rely on the
            European Commission&rsquo;s Standard Contractual Clauses (SCCs) or the EU–US Data Privacy
            Framework to ensure an adequate level of protection.
          </P>

          {/* 9 */}
          <H2>9. Cookies</H2>
          <P>
            We use only essential cookies required to operate the Service — specifically, a secure
            HTTP-only session cookie for authentication (Supabase Auth). We do not use tracking,
            analytics, or advertising cookies. No cookie consent banner is required for essential
            cookies under the ePrivacy Directive.
          </P>

          {/* 10 */}
          <H2>10. Security</H2>
          <P>
            All data is transmitted over TLS 1.2+. Data at rest is encrypted by Supabase (AES-256).
            Access to production systems is restricted to authorised personnel via MFA-protected
            credentials. We conduct periodic security reviews and promptly address identified
            vulnerabilities.
          </P>

          {/* 11 */}
          <H2>11. Children</H2>
          <P>
            DataBridge UA is a professional B2B service not directed at individuals under 16 years of
            age. We do not knowingly collect personal data from minors. If you believe a minor has
            submitted data, contact us and we will delete it promptly.
          </P>

          {/* 12 */}
          <H2>12. Changes to This Policy</H2>
          <P>
            We may update this Privacy Policy from time to time. For material changes, we will notify
            registered users by email at least 30 days before the change takes effect. Continued use
            of the Service after the effective date constitutes acceptance of the updated policy. The
            &ldquo;Last updated&rdquo; date at the top of this page always reflects the current version.
          </P>

          {/* 13 */}
          <H2>13. Contact</H2>
          <P>For privacy-related enquiries or to exercise your rights, contact us at:</P>
          <div className="bg-surface-50 border border-surface-200 rounded-xl px-5 py-4 text-sm text-surface-700 space-y-1">
            <p><strong className="text-surface-900">ФОП Назарук Назарій Богданович</strong></p>
            <p>м. Львів, Україна</p>
            <p>
              Email:{' '}
              <a href={`mailto:${PRIVACY_EMAIL}`} className="text-brand-600 hover:underline">
                {PRIVACY_EMAIL}
              </a>
            </p>
          </div>

        </div>
      </main>
      <Footer />
    </>
  );
}
