import type { ReactNode } from 'react';

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    // pt-16 clears the fixed navbar; flex centering handles the rest
    <div className="min-h-screen bg-surface-50 pt-16 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md">
        {children}
      </div>
    </div>
  );
}
