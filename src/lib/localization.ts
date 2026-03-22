// Locale-aware formatting utilities for DataBridge UA
// All functions accept a locale string matching our i18n config ('en' | 'uk' | 'de' | 'pl')

const intlLocaleMap: Record<string, string> = {
  en: 'en-GB',
  uk: 'uk-UA',
  de: 'de-DE',
  pl: 'pl-PL',
}

function getIntlLocale(locale: string): string {
  return intlLocaleMap[locale] ?? 'en-GB'
}

// ── Date Formatting ──────────────────────────────────────────────────────────

// Full date: "22 March 2026" / "22 березня 2026 р." / "22. März 2026" / "22 marca 2026"
export function formatDate(date: string | Date, locale: string): string {
  const d = typeof date === 'string' ? new Date(date) : date
  return new Intl.DateTimeFormat(getIntlLocale(locale), {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(d)
}

// Short date: "22 Mar 2026" / "22 бер. 2026 р." / "22. März 2026" / "22 mar 2026"
export function formatDateShort(date: string | Date, locale: string): string {
  const d = typeof date === 'string' ? new Date(date) : date
  return new Intl.DateTimeFormat(getIntlLocale(locale), {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(d)
}

// Date with time: "22 Mar 2026, 14:30"
export function formatDateTime(date: string | Date, locale: string): string {
  const d = typeof date === 'string' ? new Date(date) : date
  return new Intl.DateTimeFormat(getIntlLocale(locale), {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(d)
}

// Relative time: "2 days ago" / "2 дні тому" / "vor 2 Tagen" / "2 dni temu"
export function formatRelativeTime(date: string | Date, locale: string): string {
  const d = typeof date === 'string' ? new Date(date) : date
  const diffMs = Date.now() - d.getTime()
  const diffMinutes = Math.floor(diffMs / 60_000)
  const diffHours   = Math.floor(diffMs / 3_600_000)
  const diffDays    = Math.floor(diffMs / 86_400_000)

  const rtf = new Intl.RelativeTimeFormat(getIntlLocale(locale), { numeric: 'auto' })

  if (diffMinutes < 1)   return rtf.format(0, 'minute')
  if (diffMinutes < 60)  return rtf.format(-diffMinutes, 'minute')
  if (diffHours   < 24)  return rtf.format(-diffHours, 'hour')
  if (diffDays    < 30)  return rtf.format(-diffDays, 'day')
  if (diffDays    < 365) return rtf.format(-Math.floor(diffDays / 30), 'month')
  return rtf.format(-Math.floor(diffDays / 365), 'year')
}

// ── Number Formatting ────────────────────────────────────────────────────────

// Regular number with thousand separators: "1,234" / "1 234" / "1.234"
export function formatNumber(num: number, locale: string): string {
  return new Intl.NumberFormat(getIntlLocale(locale)).format(num)
}

// Percentage: "42%" / "42 %"
export function formatPercent(num: number, locale: string): string {
  return new Intl.NumberFormat(getIntlLocale(locale), {
    style: 'percent',
    maximumFractionDigits: 0,
  }).format(num / 100)
}

// Compact: "2.4M" / "2,4 млн" / "2,4 Mio."
export function formatCompactNumber(num: number, locale: string): string {
  return new Intl.NumberFormat(getIntlLocale(locale), {
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(num)
}

// ── Currency Formatting ──────────────────────────────────────────────────────

// EUR (whole): "€29" / "29 €" / "29 €"
export function formatCurrency(amount: number, locale: string, currency = 'EUR'): string {
  return new Intl.NumberFormat(getIntlLocale(locale), {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}

// EUR (with decimals): "€29.00" / "29,00 €"
export function formatCurrencyPrecise(amount: number, locale: string, currency = 'EUR'): string {
  return new Intl.NumberFormat(getIntlLocale(locale), {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)
}

// UAH: "45 200 000 000 ₴" / "45 200 000 000 грн."
export function formatUAH(amount: number, locale: string): string {
  return new Intl.NumberFormat(getIntlLocale(locale), {
    style: 'currency',
    currency: 'UAH',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}
