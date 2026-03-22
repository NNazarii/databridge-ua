/**
 * Shared locale cookie utilities — safe to use in client-side code only.
 * Server-side locale reading is handled by src/i18n/request.ts via next/headers.
 */

const COOKIE_NAME = 'locale';
const MAX_AGE = 60 * 60 * 24 * 365; // 1 year

export function setLocaleCookie(locale: string): void {
  if (typeof document === 'undefined') return;
  document.cookie = `${COOKIE_NAME}=${encodeURIComponent(locale)};path=/;max-age=${MAX_AGE};samesite=lax`;
}

export function getLocaleCookie(): string {
  if (typeof document === 'undefined') return 'en';
  const match = document.cookie.match(/(?:^|; )locale=([^;]*)/);
  return match ? decodeURIComponent(match[1]) : 'en';
}
