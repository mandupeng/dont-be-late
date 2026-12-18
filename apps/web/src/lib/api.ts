export type Currency = 'KRW' | 'USD' | 'JPY' | 'EUR' | 'CNY' | 'TWD' | 'BRL';

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  avatar_url?: string;
  plan: string;
}

const API_BASE = import.meta.env.VITE_API_URL || '/api';

export function getCurrencyForLanguage(lang: string): Currency {
  const code = lang.toLowerCase();
  if (code.startsWith('ko')) return 'KRW';
  if (code.startsWith('ja')) return 'JPY';
  if (code === 'zh-tw' || code === 'zh-hk' || code === 'zh-hant') return 'TWD';
  if (code.startsWith('zh')) return 'CNY';
  if (code.startsWith('fr') || code.startsWith('de') || code.startsWith('es')) return 'EUR';
  if (code.startsWith('pt')) return 'BRL';
  return 'USD';
}

const ZERO_DECIMAL_CURRENCIES = new Set<Currency>(['KRW', 'JPY']);

export function formatPrice(amount: number, currency: Currency, locale = 'en-US'): string {
  const majorAmount = ZERO_DECIMAL_CURRENCIES.has(currency) ? amount : amount / 100;
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    maximumFractionDigits: ZERO_DECIMAL_CURRENCIES.has(currency) ? 0 : 2
  }).format(majorAmount);
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
  token?: string | null
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>)
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(err.error || `HTTP ${res.status}`);
  }
  return res.json() as Promise<T>;
}
