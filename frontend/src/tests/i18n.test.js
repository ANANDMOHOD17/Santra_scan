import { describe, it, expect } from 'vitest';
import en from '../i18n/en.json';
import hi from '../i18n/hi.json';
import mr from '../i18n/mr.json';

function collectKeys(obj, prefix = '') {
  return Object.keys(obj)
    .sort()
    .flatMap((key) => {
      const fullKey = prefix ? `${prefix}.${key}` : key;
      const val = obj[key];
      if (val && typeof val === 'object' && !Array.isArray(val)) {
        return collectKeys(val, fullKey);
      }
      return [fullKey];
    });
}

describe('i18n translation parity', () => {
  it('en.json, hi.json, and mr.json have identical nested keys', () => {
    const enKeys = collectKeys(en);
    const hiKeys = collectKeys(hi);
    const mrKeys = collectKeys(mr);

    expect(hiKeys).toEqual(enKeys);
    expect(mrKeys).toEqual(enKeys);
  });
});
