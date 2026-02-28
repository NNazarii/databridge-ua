import { Building2, MapPin, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { SearchResult } from '@/types';

interface CompanyCardProps {
  company: SearchResult;
  selected?: boolean;
  onClick: () => void;
}

const STATUS_LABELS: Record<SearchResult['status'], string> = {
  active:      'Active',
  inactive:    'Inactive',
  bankrupt:    'Bankrupt',
  liquidating: 'Liquidating',
};

const STATUS_CLASS: Record<SearchResult['status'], string> = {
  active:      'badge-success',
  inactive:    'bg-surface-100 text-surface-500 px-2.5 py-0.5 rounded-full text-xs font-semibold',
  bankrupt:    'badge-danger',
  liquidating: 'badge-warning',
};

export default function CompanyCard({ company, selected = false, onClick }: CompanyCardProps) {
  const primaryActivity = company.activities[0] ?? '';

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'w-full text-left px-4 py-4 rounded-xl border transition-all duration-150',
        'flex items-start gap-3 group',
        selected
          ? 'border-brand-400 bg-brand-50 shadow-sm'
          : 'border-surface-200 bg-white hover:border-surface-300 hover:shadow-sm',
      )}
    >
      {/* Icon */}
      <div className={cn(
        'w-10 h-10 rounded-lg flex items-center justify-center shrink-0 mt-0.5',
        selected ? 'bg-brand-100' : 'bg-surface-100 group-hover:bg-surface-200',
        'transition-colors',
      )}>
        <Building2
          className={cn('w-5 h-5', selected ? 'text-brand-600' : 'text-surface-500')}
          strokeWidth={1.75}
          aria-hidden="true"
        />
      </div>

      {/* Body */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2 mb-1">
          <p className={cn(
            'text-sm font-semibold leading-tight truncate',
            selected ? 'text-brand-900' : 'text-surface-900',
          )}>
            {company.nameEn}
          </p>
          <span className={cn(STATUS_CLASS[company.status], 'shrink-0')}>
            {STATUS_LABELS[company.status]}
          </span>
        </div>

        <p className="text-xs font-mono text-surface-400 mb-1.5">
          EDRPOU&nbsp;{company.edrpou}
        </p>

        {primaryActivity && (
          <p className="text-xs text-surface-500 truncate mb-1.5">
            {primaryActivity}
          </p>
        )}

        <div className="flex items-center gap-1 text-xs text-surface-400">
          <MapPin className="w-3 h-3 shrink-0" aria-hidden="true" />
          <span className="truncate">{company.address}</span>
        </div>
      </div>

      {/* Arrow */}
      <ChevronRight
        className={cn(
          'w-4 h-4 shrink-0 mt-3 transition-colors',
          selected ? 'text-brand-500' : 'text-surface-300 group-hover:text-surface-400',
        )}
        aria-hidden="true"
      />
    </button>
  );
}
