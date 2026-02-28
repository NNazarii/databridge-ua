import { Loader2 } from 'lucide-react';

export default function Loading() {
  return (
    <div className="min-h-screen bg-surface-50 flex items-center justify-center">
      <div className="flex flex-col items-center gap-4 animate-fade-in">
        <Loader2 className="w-8 h-8 animate-spin text-brand-500" aria-hidden="true" />
        <p className="text-sm text-surface-400 font-medium">Loading…</p>
      </div>
    </div>
  );
}
