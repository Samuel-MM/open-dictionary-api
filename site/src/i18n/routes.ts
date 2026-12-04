export const LOCALES = ['en', 'es', 'pt-br'] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'en';

export const SITE_URL = 'https://opendictionary.dev';

export const HREFLANG: Record<Locale, string> = { en: 'en', es: 'es', 'pt-br': 'pt-BR' };

export const OG_LOCALE: Record<Locale, string> = { en: 'en_US', es: 'es_ES', 'pt-br': 'pt_BR' };

export const LOCALE_SHORT: Record<Locale, string> = { en: 'EN', es: 'ES', 'pt-br': 'PT' };

export const LOCALE_NAME: Record<Locale, string> = { en: 'English', es: 'Español', 'pt-br': 'Português (Brasil)' };

export type PageId = 'home' | 'docs';

const PAGE_SLUGS: Record<PageId, string> = { home: '', docs: 'docs/' };

export function pagePath(locale: Locale, page: PageId): string {
  const prefix = locale === DEFAULT_LOCALE ? '/' : `/${locale}/`;
  return `${prefix}${PAGE_SLUGS[page]}`;
}

export function absoluteUrl(path: string): string {
  return `${SITE_URL}${path}`;
}

export function alternates(page: PageId): { hreflang: string; href: string }[] {
  return [
    ...LOCALES.map((locale) => ({ hreflang: HREFLANG[locale], href: absoluteUrl(pagePath(locale, page)) })),
    { hreflang: 'x-default', href: absoluteUrl(pagePath(DEFAULT_LOCALE, page)) },
  ];
}
