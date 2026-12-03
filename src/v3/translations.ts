import type { KaikkiEntry, KaikkiTranslation } from '../kaikki/types.ts';
import { uniqueWords } from '../group.ts';
import { wiktionaryUrl } from '../keys.ts';
import { WIKTIONARY_LICENSE } from '../licenses.ts';
import { partOfSpeechName } from '../pos.ts';
import { definitionOf } from '../senses.ts';
import type { V3Translation, V3TranslationsResponse } from './types.ts';

function toTranslation(entry: KaikkiEntry, raw: KaikkiTranslation, fallbackSense: string | undefined): V3Translation | null {
  const translation = raw.word?.trim();
  const languageCode = (raw.lang_code ?? raw.code)?.trim();
  const language = raw.lang?.trim();
  if (translation === undefined || translation === '' || languageCode === undefined || language === undefined) return null;

  const result: V3Translation = {
    word: entry.word,
    partOfSpeech: partOfSpeechName(entry.pos),
    language,
    languageCode,
    translation,
  };
  const sense = raw.sense?.trim() ?? fallbackSense;
  if (sense !== undefined && sense !== '') result.sense = sense;
  if (raw.roman !== undefined && raw.roman !== '') result.roman = raw.roman;
  if (raw.tags !== undefined && raw.tags.length > 0) result.tags = raw.tags;
  if (raw.note !== undefined && raw.note !== '') result.note = raw.note;
  return result;
}

export function toTranslations(key: string, entries: readonly KaikkiEntry[]): V3TranslationsResponse | null {
  const seen = new Set<string>();
  const translations: V3Translation[] = [];

  const add = (translation: V3Translation | null): void => {
    if (translation === null) return;
    const identity = [
      translation.word,
      translation.partOfSpeech,
      translation.sense ?? '',
      translation.languageCode,
      translation.translation,
    ].join('\u0000');
    if (seen.has(identity)) return;
    seen.add(identity);
    translations.push(translation);
  };

  for (const entry of entries) {
    for (const raw of entry.translations ?? []) add(toTranslation(entry, raw, undefined));
    for (const sense of entry.senses ?? []) {
      for (const raw of sense.translations ?? []) add(toTranslation(entry, raw, definitionOf(sense)));
    }
  }

  if (translations.length === 0) return null;
  return {
    word: key,
    translations,
    license: WIKTIONARY_LICENSE,
    sourceUrls: uniqueWords(entries).map(wiktionaryUrl),
  };
}
