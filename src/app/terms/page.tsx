import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Terms of Service',
  description: 'DataBridge UA Terms of Service — rules and conditions governing use of our platform.',
};

const LAST_UPDATED = 'February 28, 2026';

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-surface-50 pt-16">
      <div className="max-w-3xl mx-auto px-4 py-16">
        <div className="bg-white rounded-2xl border border-surface-200 px-8 py-10">

          <p className="text-xs font-semibold text-surface-400 uppercase tracking-widest mb-2">
            Legal
          </p>
          <h1 className="font-display text-3xl font-bold text-surface-900 mb-2">
            Terms of Service
          </h1>
          <p className="text-sm text-surface-400 mb-10">Last updated: {LAST_UPDATED}</p>

          <div className="prose prose-sm max-w-none text-surface-700 space-y-8">

            <section>
              <h2 className="font-display text-lg font-semibold text-surface-900 mb-3">1. Acceptance of Terms</h2>
              <p>
                By accessing or using DataBridge UA (&ldquo;the Service&rdquo;), you agree to be bound by these Terms of
                Service. If you do not agree to all the terms and conditions of this agreement, you may not access
                or use the Service.
              </p>
            </section>

            <section>
              <h2 className="font-display text-lg font-semibold text-surface-900 mb-3">2. Description of Service</h2>
              <p>
                DataBridge UA provides compliance verification reports for Ukrainian legal entities using publicly
                available data from official Ukrainian registries, including the Unified State Register of Legal
                Entities (EDRPOU) and sanction databases. Reports are generated for informational purposes only
                and do not constitute legal advice.
              </p>
            </section>

            <section>
              <h2 className="font-display text-lg font-semibold text-surface-900 mb-3">3. User Accounts</h2>
              <p>
                You must create an account to access most features of the Service. You are responsible for
                maintaining the confidentiality of your account credentials and for all activities that occur
                under your account. You must notify us immediately of any unauthorized use of your account.
              </p>
            </section>

            <section>
              <h2 className="font-display text-lg font-semibold text-surface-900 mb-3">4. Subscriptions and Payments</h2>
              <p>
                Paid plans are billed on a monthly or annual basis. Payments are processed securely via Stripe.
                Subscription fees are non-refundable except where required by applicable law. We reserve the right
                to change pricing with 30 days&apos; notice.
              </p>
            </section>

            <section>
              <h2 className="font-display text-lg font-semibold text-surface-900 mb-3">5. Acceptable Use</h2>
              <p>You agree not to use the Service to:</p>
              <ul className="list-disc list-inside space-y-1 mt-2">
                <li>Violate any applicable laws or regulations</li>
                <li>Infringe on the intellectual property rights of others</li>
                <li>Attempt to gain unauthorized access to the Service or its systems</li>
                <li>Resell or redistribute report data without prior written consent</li>
                <li>Use automated tools to scrape or bulk-download data</li>
              </ul>
            </section>

            <section>
              <h2 className="font-display text-lg font-semibold text-surface-900 mb-3">6. Data Accuracy</h2>
              <p>
                While we strive to provide accurate and up-to-date information, DataBridge UA does not warrant
                the completeness, accuracy, or timeliness of any information provided. Data is sourced from
                third-party registries and may not reflect the most current status of a company.
              </p>
            </section>

            <section>
              <h2 className="font-display text-lg font-semibold text-surface-900 mb-3">7. Limitation of Liability</h2>
              <p>
                To the maximum extent permitted by law, DataBridge UA shall not be liable for any indirect,
                incidental, special, consequential, or punitive damages arising from your use of the Service.
                Our total liability shall not exceed the amount paid by you in the 12 months preceding the claim.
              </p>
            </section>

            <section>
              <h2 className="font-display text-lg font-semibold text-surface-900 mb-3">8. Changes to Terms</h2>
              <p>
                We reserve the right to modify these Terms at any time. We will notify you of material changes
                via email or a prominent notice within the Service. Continued use of the Service after changes
                constitutes your acceptance of the revised Terms.
              </p>
            </section>

            <section>
              <h2 className="font-display text-lg font-semibold text-surface-900 mb-3">9. Contact</h2>
              <p>
                For questions about these Terms, contact us at{' '}
                <a href="mailto:legal@databridge.eu" className="text-brand-600 hover:text-brand-700 font-medium">
                  legal@databridge.eu
                </a>.
              </p>
            </section>

          </div>

          <div className="mt-10 pt-8 border-t border-surface-200 flex flex-wrap gap-4">
            <Link href="/privacy" className="text-sm text-brand-600 hover:text-brand-700 font-medium">
              Privacy Policy
            </Link>
            <Link href="/" className="text-sm text-surface-500 hover:text-surface-700 font-medium">
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
