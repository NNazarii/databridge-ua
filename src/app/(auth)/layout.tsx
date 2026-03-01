import Link from 'next/link';
import { Shield } from 'lucide-react';
import type { ReactNode } from 'react';

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-surface-50 flex flex-col items-center justify-center p-4">
      {/* Logo */}
      <Link href="/" className="flex items-center gap-2.5 mb-8 group">
        <div className="w-9 h-9 bg-brand-600 rounded-xl flex items-center justify-center shadow-sm group-hover:bg-brand-700 transition-colors">
          <Shield className="w-5 h-5 text-white" strokeWidth={2.5} aria-hidden="true" />
        </div>
        <span className="font-display font-bold text-xl text-surface-900">
          DataBridge <span className="text-brand-600">UA</span>
        </span>
      </Link>

      {/* Card */}
      <div className="w-full max-w-md">
        {children}
      </div>
    </div>
  );
}
