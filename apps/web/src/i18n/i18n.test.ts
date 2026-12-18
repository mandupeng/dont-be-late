import { describe, expect, it } from 'vitest';
import { en } from './locales/en';
import { ja } from './locales/ja';
import { ko } from './locales/ko';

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

describe('i18n locale bundles', () => {
  it('has identical keys and non-empty translations across ko, en, and ja', () => {
    const koKeys = collectKeys(ko);
    const enKeys = collectKeys(en);
    const jaKeys = collectKeys(ja);

    expect(enKeys).toEqual(koKeys);
    expect(jaKeys).toEqual(koKeys);
  });
});
