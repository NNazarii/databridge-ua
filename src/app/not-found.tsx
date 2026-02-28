import Link from 'next/link';
import { AlertTriangle, Home, Search } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-surface-50 flex items-center justify-center px-4">
      <div className="text-center animate-fade-in">
        <div className="flex justify-center mb-6">
          <div className="w-20 h-20 rounded-2xl bg-orange-50 flex items-center justify-center">
            <AlertTriangle className="w-10 h-10 text-orange-500" strokeWidth={1.5} aria-hidden="true" />
          </div>
        </div>

        <p className="text-sm font-semibold text-surface-400 uppercase tracking-widest mb-2">
          404
        </p>
        <h1 className="font-display text-3xl font-bold text-surface-900 mb-3">
          Page not found
        </h1>
        <p className="text-surface-500 mb-8 max-w-sm mx-auto">
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link href="/" className="btn-secondary gap-2">
            <Home className="w-4 h-4" aria-hidden="true" />
            Go Home
          </Link>
          <Link href="/search" className="btn-primary gap-2">
            <Search className="w-4 h-4" aria-hidden="true" />
            Search Companies
          </Link>
        </div>
      </div>
    </div>
  );
}
