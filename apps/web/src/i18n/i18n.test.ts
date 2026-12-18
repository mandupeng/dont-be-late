import { describe, expect, it } from 'vitest';
import { ar } from './locales/ar';
import { de } from './locales/de';
import { en } from './locales/en';
import { es } from './locales/es';
import { fr } from './locales/fr';
import { ja } from './locales/ja';
import { ko } from './locales/ko';
import { pt } from './locales/pt';
import { zhCN } from './locales/zh-CN';
import { zhTW } from './locales/zh-TW';

function collectKeys(obj: Record<string, unknown>, prefix = ''): string[] {
  const keys: string[] = [];
  for (const [k, v] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      keys.push(...collectKeys(v as Record<string, unknown>, path));
    } else {
      expect(typeof v === 'string' && v.trim().length > 0, `Empty translation at ${path}`).toBe(true);
      keys.push(path);
    }
  }
  return keys.sort();
}

describe('i18n locale bundles (10 languages)', () => {
  it('has identical keys and non-empty translations across all 10 locales', () => {
    const koKeys = collectKeys(ko);
    const locales = { en, ja, zhCN, zhTW, es, fr, de, pt, ar };
    for (const [name, bundle] of Object.entries(locales)) {
      expect(collectKeys(bundle), `Key mismatch in ${name}`).toEqual(koKeys);
    }
  });
});
