import { describe, expect, it } from 'vitest';
import { formatPrice, getCurrencyForLanguage } from './api';

describe('language-to-currency mapping', () => {
  it('maps each language directly to its native currency', () => {
    expect(getCurrencyForLanguage('ko')).toBe('KRW');
    expect(getCurrencyForLanguage('ja')).toBe('JPY');
    expect(getCurrencyForLanguage('zh-CN')).toBe('CNY');
    expect(getCurrencyForLanguage('zh-TW')).toBe('TWD');
    expect(getCurrencyForLanguage('fr')).toBe('EUR');
    expect(getCurrencyForLanguage('de')).toBe('EUR');
    expect(getCurrencyForLanguage('es')).toBe('EUR');
    expect(getCurrencyForLanguage('pt')).toBe('BRL');
    expect(getCurrencyForLanguage('en')).toBe('USD');
  });

  it('formats zero-decimal and two-decimal currencies cleanly', () => {
    expect(formatPrice(12900, 'KRW', 'ko')).toContain('12,900');
    expect(formatPrice(999, 'USD', 'en-US')).toBe('$9.99');
  });
});
