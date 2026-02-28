import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Loader2 } from 'lucide-react';
import SearchContent from './_content';

export const metadata: Metadata = {
  title: 'Search Ukrainian Companies',
  description:
    'Search and verify Ukrainian companies by name or EDRPOU code. Get instant AML and compliance reports.',
};

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-surface-50 flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-brand-500" aria-hidden="true" />
        </div>
      }
    >
      <SearchContent />
    </Suspense>
  );
}
