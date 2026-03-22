import Link from 'next/link';
import type { Metadata } from 'next';
import AutoRedirect from './_redirect';
import { getTranslations } from 'next-intl/server';

export const metadata: Metadata = {
  title: 'Payment Successful — DataBridge UA',
  description: 'Your compliance report is being generated.',
};

export default async function CheckoutSuccessPage() {
  const t = await getTranslations('checkout');

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4 pt-16">
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-10 max-w-md w-full text-center">

        {/* Green checkmark */}
        <div className="flex justify-center mb-6">
          <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center" aria-hidden="true">
            <svg
              className="w-8 h-8 text-green-600"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2.5}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M5 13l4 4L19 7" />
            </svg>
          </div>
        </div>

        <h1 className="text-2xl font-bold text-gray-900 mb-3">
          {t('success')}
        </h1>
        <p className="text-gray-500 text-sm leading-relaxed mb-8">
          {t('thankYou')}
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href="/dashboard"
            className="inline-flex items-center justify-center px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm rounded-xl transition-colors"
          >
            {t('goToDashboard')}
          </Link>
          <Link
            href="/search"
            className="inline-flex items-center justify-center px-6 py-3 border border-gray-200 hover:bg-gray-50 text-gray-700 font-semibold text-sm rounded-xl transition-colors"
          >
            {t('generateAnother')}
          </Link>
        </div>

        <AutoRedirect />
      </div>
    </div>
  );
}
