import { en, type Dict } from './en';
import { es } from './es';
import { ptBr } from './pt-br';
import type { Locale } from './routes';

export type { Dict };

export const ui: Record<Locale, Dict> = { en, es, 'pt-br': ptBr };

export function useTranslations(locale: Locale): Dict {
  return ui[locale];
}
