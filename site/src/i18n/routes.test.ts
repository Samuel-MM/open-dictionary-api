import { describe, expect, it } from 'vitest';
import { alternates, pagePath } from './routes';

describe('pagePath', () => {
  it('serves the default locale without a prefix', () => {
    expect(pagePath('en', 'home')).toBe('/');
    expect(pagePath('en', 'docs')).toBe('/docs/');
  });

  it('prefixes the other locales with their folder', () => {
    expect(pagePath('es', 'home')).toBe('/es/');
    expect(pagePath('pt-br', 'docs')).toBe('/pt-br/docs/');
  });
});

describe('alternates', () => {
  it('lists every locale with its hreflang plus x-default pointing at english', () => {
    expect(alternates('docs')).toEqual([
      { hreflang: 'en', href: 'https://opendictionary.dev/docs/' },
      { hreflang: 'es', href: 'https://opendictionary.dev/es/docs/' },
      { hreflang: 'pt-BR', href: 'https://opendictionary.dev/pt-br/docs/' },
      { hreflang: 'x-default', href: 'https://opendictionary.dev/docs/' },
    ]);
  });
});
