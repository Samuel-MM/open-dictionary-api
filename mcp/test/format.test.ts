import { describe, expect, it } from 'vitest';
import { defineWord, pronounceWord, translateWord } from '../src/format.ts';
import { hello, helloTranslations, set } from './fixtures.ts';

function defined(...args: Parameters<typeof defineWord>) {
  const outcome = defineWord(...args);
  if (outcome.kind !== 'ok') throw new Error(`expected ok, got ${outcome.kind}`);
  return outcome.result;
}

function translated(...args: Parameters<typeof translateWord>) {
  const outcome = translateWord(...args);
  if (outcome.kind !== 'ok') throw new Error(`expected ok, got ${outcome.kind}`);
  return outcome.result;
}

describe('defineWord', () => {
  it('keeps at most max_senses per part of speech and says how many were left out', () => {
    const result = defined(set, { maxSenses: 3, includeEtymology: true });
    const parts = result.entries.flatMap((entry) => entry.partsOfSpeech);

    for (const part of parts) {
      expect(part.senses.length).toBeLessThanOrEqual(3);
      expect(part.sensesShown).toBe(part.senses.length);
    }
    const hidden = parts.reduce((total, part) => total + part.sensesTotal - part.sensesShown, 0);
    expect(hidden).toBeGreaterThan(0);
    expect(result.note).toContain(`${hidden} more senses`);
  });

  it('keeps the result for set small enough for a model context', () => {
    const result = defined(set, { maxSenses: 5, includeEtymology: true });

    expect(JSON.stringify(result).length).toBeLessThan(20_000);
    expect(JSON.stringify(set).length).toBeGreaterThan(JSON.stringify(result).length * 3);
  });

  it('filters by part of speech without caring about case', () => {
    const result = defined(set, { partOfSpeech: 'Adjective', maxSenses: 50, includeEtymology: false });
    const parts = result.entries.flatMap((entry) => entry.partsOfSpeech);

    expect(parts.map((part) => part.partOfSpeech)).toEqual(['adjective']);
    expect(result.note).toBeUndefined();
    expect(result.entries.every((entry) => entry.etymology === undefined)).toBe(true);
  });

  it('lists the parts of speech that exist when the filter matches none', () => {
    expect(defineWord(hello, { partOfSpeech: 'adverb', maxSenses: 5, includeEtymology: true })).toEqual({
      kind: 'noPartOfSpeech',
      available: ['interjection', 'noun', 'verb'],
    });
  });

  it('shortens long etymologies and examples', () => {
    const result = defined(hello, { maxSenses: 50, includeEtymology: true });
    const etymology = result.entries[0]?.etymology ?? '';

    expect(etymology.length).toBeLessThanOrEqual(501);
    expect(etymology.endsWith('…')).toBe(true);
    for (const sense of result.entries.flatMap((entry) => entry.partsOfSpeech.flatMap((part) => part.senses))) {
      for (const example of sense.examples ?? []) expect(example.length).toBeLessThanOrEqual(241);
    }
  });

  it('gives a short pronunciation, synonyms, antonyms, source and license', () => {
    const result = defined(hello, { maxSenses: 5, includeEtymology: true });
    const interjection = result.entries[0]?.partsOfSpeech.find((part) => part.partOfSpeech === 'interjection');

    expect(result.pronunciation).toEqual(['/hɛˈloʊ/ (US)', '/ˈhɛloʊ/ (US)', '/həˈləʊ/ (UK)']);
    expect(interjection?.synonyms).toContain('hi');
    expect(interjection?.antonyms).toContain('goodbye');
    expect(result.source).toBe('https://en.wiktionary.org/wiki/hello');
    expect(result.license).toBe('CC BY-SA 4.0');
  });

  it('uses the singular when only one sense is left out', () => {
    const limited = defined(hello, { partOfSpeech: 'interjection', maxSenses: 4, includeEtymology: false });

    expect(limited.entries[0]?.partsOfSpeech[0]?.sensesTotal).toBe(5);
    expect(limited.note).toBe('1 more sense is not shown. Raise max_senses or pass part_of_speech to see them.');
  });

  it('leaves out empty lists and missing values', () => {
    const text = JSON.stringify(defined(set, { maxSenses: 50, includeEtymology: true }));

    expect(text).not.toContain('[]');
    expect(text).not.toContain('null');
  });
});

describe('pronounceWord', () => {
  it('lists unique transcriptions by accent and audio with license and author', () => {
    const result = pronounceWord(hello);

    expect(result.pronunciations).toContainEqual({ ipa: '/həˈləʊ/', accent: 'UK' });
    expect(result.pronunciations).toContainEqual({ enpr: "hĕ-lō'" });
    expect(result.audio[0]).toEqual({
      url: 'https://upload.wikimedia.org/wikipedia/commons/transcoded/4/48/En-uk-hello.ogg/En-uk-hello.ogg.mp3',
      source: 'https://commons.wikimedia.org/wiki/File:En-uk-hello.ogg',
      accent: 'UK',
      license: 'CC BY 3.0 us',
      author: 'Association Shtooka, Judith Franck',
    });
    expect(result.pronunciations.some((item) => item.ipa?.includes('-/'))).toBe(false);
    expect(result.rhymes).toEqual(['-ɛləʊ', '-əʊ']);
    expect(new Set(result.audio.map((clip) => clip.url)).size).toBe(result.audio.length);
  });
});

describe('translateWord', () => {
  it('filters by language name or code without caring about case', () => {
    const byName = translated(helloTranslations, { language: 'portuguese', maxResults: 25 });
    const byCode = translated(helloTranslations, { language: 'PT', maxResults: 25 });

    expect(byName.translations.map((item) => item.translation)).toContain('olá');
    expect(byName).toEqual(byCode);
    expect(byName.translations.every((item) => item.language === 'Portuguese')).toBe(true);
    expect(byName.availableLanguages).toBeUndefined();
  });

  it('falls back to a partial language name', () => {
    const result = translated(helloTranslations, { language: 'mandarin', maxResults: 25 });

    expect(result.total).toBeGreaterThan(0);
    expect(result.translations.every((item) => item.language.toLowerCase().includes('mandarin'))).toBe(true);
  });

  it('caps the list and names every language when no language is given', () => {
    const result = translated(helloTranslations, { maxResults: 10 });

    expect(result.shown).toBe(10);
    expect(result.total).toBe(helloTranslations.translations.length);
    expect(result.note).toContain(`${result.total - 10} more translations`);
    expect(result.availableLanguages).toContain('Japanese');
    expect(result.availableLanguages).toEqual([...(result.availableLanguages ?? [])].sort());
  });

  it('reports a language with no translations', () => {
    expect(translateWord(helloTranslations, { language: 'Klingonese', maxResults: 25 })).toEqual({ kind: 'noLanguage' });
  });
});
