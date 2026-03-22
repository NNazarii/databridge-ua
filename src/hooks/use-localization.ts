'use client';

import { useLocale } from 'next-intl';
import {
  formatDate,
  formatDateShort,
  formatDateTime,
  formatRelativeTime,
  formatNumber,
  formatPercent,
  formatCompactNumber,
  formatCurrency,
  formatCurrencyPrecise,
  formatUAH,
} from '@/lib/localization';

export function useLocalization() {
  const locale = useLocale();

  return {
    locale,
    formatDate:           (date: string | Date) => formatDate(date, locale),
    formatDateShort:      (date: string | Date) => formatDateShort(date, locale),
    formatDateTime:       (date: string | Date) => formatDateTime(date, locale),
    formatRelativeTime:   (date: string | Date) => formatRelativeTime(date, locale),
    formatNumber:         (num: number) => formatNumber(num, locale),
    formatPercent:        (num: number) => formatPercent(num, locale),
    formatCompactNumber:  (num: number) => formatCompactNumber(num, locale),
    formatCurrency:       (amount: number, currency?: string) => formatCurrency(amount, locale, currency),
    formatCurrencyPrecise:(amount: number, currency?: string) => formatCurrencyPrecise(amount, locale, currency),
    formatUAH:            (amount: number) => formatUAH(amount, locale),
  };
}
