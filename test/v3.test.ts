import { describe, expect, it } from 'vitest';
import { orderForKey } from '../src/group.ts';
import { toTranslations } from '../src/v3/translations.ts';
import { toV3 } from '../src/v3/transform.ts';
import { entry, loadFixture } from './helpers.ts';

describe('toV3', () => {
  it('returns every etymology with its number and text for bank', () => {
    const result = toV3('bank', loadFixture('bank'), new Map());
    expect(result?.entries.map((item) => item.etymologyNumber)).toEqual([1, 2, 3, 4]);
    expect(result?.entries[0]?.etymology).toBeTruthy();
    expect(result?.entries[0]?.hyphenation).toEqual([['bank']]);
  });

  it('keeps the full sense structure of run', () => {
    const result = toV3('run', loadFixture('run'), new Map());
    const verb = result?.entries[0]?.partsOfSpeech[0];
    expect(verb?.partOfSpeech).toBe('verb');
    expect(verb?.headword).toContain('simple past ran');
    expect(verb?.forms).toContainEqual({ form: 'ran', tags: ['past'] });
    expect(verb?.forms.some((form) => form.tags.includes('table-tags'))).toBe(false);
    const sense = verb?.senses.find((item) => item.definition === 'To go at a fast pace; to move quickly.');
    expect(sense?.parentDefinitions).toEqual(['To move swiftly.']);
    expect(sense?.tags).toEqual(['intransitive']);
    expect(sense?.examples.some((example) => example.type === 'quotation' && example.reference !== undefined)).toBe(true);
  });

  it('includes pronunciations by accent and audio with both formats', () => {
    const result = toV3('hello', loadFixture('hello'), new Map());
    const first = result?.entries[0];
    expect(first?.pronunciations.some((item) => item.accents.includes('US'))).toBe(true);
    expect(first?.audio.find((clip) => clip.file === 'En-uk-hello.ogg')).toMatchObject({ accents: ['UK'] });
    expect(first?.audio[0]?.mp3Url).toMatch(/\.mp3$/);
    expect(first?.audio[0]?.oggUrl).toMatch(/\.ogg$/);
  });

  it('maps every kind of relation and removes duplicates', () => {
    const result = toV3(
      'big',
      [
        entry({
          word: 'big',
          synonyms: [{ word: 'large' }, { word: 'large' }],
          coordinate_terms: [{ word: 'huge', tags: ['informal'] }],
          senses: [{ glosses: ['Large.'], hypernyms: [{ word: 'size' }] }],
        }),
      ],
      new Map(),
    );
    const part = result?.entries[0]?.partsOfSpeech[0];
    expect(part?.relations).toEqual({ synonyms: [{ word: 'large' }], coordinateTerms: [{ word: 'huge', tags: ['informal'] }] });
    expect(part?.senses[0]?.relations).toEqual({ hypernyms: [{ word: 'size' }] });
  });

  it('exposes form-of and alt-of references', () => {
    const result = toV3('ran', [entry({ word: 'ran', pos: 'verb', senses: [{ glosses: ['simple past of run'], form_of: [{ word: 'run' }] }] })], new Map());
    expect(result?.entries[0]?.partsOfSpeech[0]?.senses[0]?.formOf).toEqual([{ word: 'run' }]);
  });

  it('lists exact case entries before capitalized ones', () => {
    const ordered = orderForKey('bank', [entry({ word: 'Bank', pos: 'name' }), entry({ word: 'bank' })]);
    const result = toV3('bank', ordered, new Map());
    expect(result?.entries.map((item) => item.word)).toEqual(['bank', 'Bank']);
    expect(result?.sourceUrls).toEqual(['https://en.wiktionary.org/wiki/bank', 'https://en.wiktionary.org/wiki/Bank']);
  });

  it('returns null when nothing has a definition', () => {
    expect(toV3('x', [entry({ word: 'x', senses: [] })], new Map())).toBeNull();
  });
});

describe('toTranslations', () => {
  it('collects entry and sense translations with part of speech and sense', () => {
    const result = toTranslations('hello', loadFixture('hello'));
    expect(result?.translations.length).toBeGreaterThan(100);
    expect(result?.translations.find((item) => item.languageCode === 'pt')).toMatchObject({
      word: 'hello',
      partOfSpeech: 'interjection',
      language: 'Portuguese',
    });
  });

  it('uses the sense definition when a sense level translation has no sense label', () => {
    const result = toTranslations('cat', [
      entry({ word: 'cat', senses: [{ glosses: ['A feline.'], translations: [{ lang: 'Portuguese', lang_code: 'pt', word: 'gato' }] }] }),
    ]);
    expect(result?.translations).toEqual([
      { word: 'cat', partOfSpeech: 'noun', sense: 'A feline.', language: 'Portuguese', languageCode: 'pt', translation: 'gato' },
    ]);
  });

  it('returns null without translations', () => {
    expect(toTranslations('x', [entry({ word: 'x' })])).toBeNull();
  });
});
