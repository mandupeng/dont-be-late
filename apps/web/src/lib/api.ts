export type Currency = 'KRW' | 'USD' | 'JPY';

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  avatar_url?: string;
  plan: string;
}

const API_BASE = import.meta.env.VITE_API_URL || '/api';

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

export function formatPrice(amount: number, currency: Currency): string {
  if (currency === 'KRW') return `₩${amount.toLocaleString('ko-KR')}`;
  if (currency === 'JPY') return `¥${amount.toLocaleString('ja-JP')}`;
  return `$${(amount / 100).toFixed(2)}`;
}
