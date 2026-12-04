import { describe, expect, it } from 'vitest';
import { LOCALES } from './routes';
import { ui } from './ui';

function leaves(value: unknown, path = ''): [string, unknown][] {
  if (value !== null && typeof value === 'object') {
    return Object.entries(value).flatMap(([key, child]) => leaves(child, path ? `${path}.${key}` : key));
  }
  return [[path, value]];
}

describe('ui dictionaries', () => {
  const english = leaves(ui.en).map(([key]) => key).sort();

  it.each(LOCALES)('%s has exactly the same keys as english', (locale) => {
    expect(leaves(ui[locale]).map(([key]) => key).sort()).toEqual(english);
  });

  it.each(LOCALES)('%s has only non empty strings', (locale) => {
    for (const [key, value] of leaves(ui[locale])) {
      expect(typeof value, key).toBe('string');
      expect(String(value).trim(), key).not.toBe('');
    }
  });

  const dashes = new RegExp(`[${String.fromCharCode(0x2013, 0x2014)}]`);

  it.each(LOCALES)('%s never uses em or en dashes', (locale) => {
    for (const [key, value] of leaves(ui[locale])) {
      expect(String(value), key).not.toMatch(dashes);
    }
  });
});
