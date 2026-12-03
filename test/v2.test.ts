import { describe, expect, it } from 'vitest';
import { toV2 } from '../src/v2/transform.ts';
import { entry, loadFixture } from './helpers.ts';

describe('toV2 with real Wiktionary data', () => {
  it('builds hello as a single entry with noun, verb and interjection meanings', () => {
    const result = toV2(loadFixture('hello'), new Map());
    expect(result).toHaveLength(1);
    expect(result[0]?.word).toBe('hello');
    expect(result[0]?.meanings.map((meaning) => meaning.partOfSpeech)).toEqual(['interjection', 'noun', 'verb']);
    expect(result[0]?.license.name).toBe('CC BY-SA 4.0');
    expect(result[0]?.sourceUrls).toEqual(['https://en.wiktionary.org/wiki/hello']);
  });

  it('splits bank into one entry per etymology', () => {
    const result = toV2(loadFixture('bank'), new Map());
    expect(result).toHaveLength(4);
    expect(result[0]?.meanings.map((meaning) => meaning.partOfSpeech)).toEqual(['noun', 'verb']);
  });

  it('keeps the response keys in the same order as dictionaryapi.dev', () => {
    const [first] = toV2(loadFixture('hello'), new Map());
    expect(Object.keys(first ?? {})).toEqual(['word', 'phonetic', 'phonetics', 'meanings', 'license', 'sourceUrls']);
    expect(Object.keys(first?.meanings[0] ?? {})).toEqual(['partOfSpeech', 'definitions', 'synonyms', 'antonyms']);
  });

  it('pairs audio with the IPA of the same accent and keeps other accents as text only', () => {
    const [first] = toV2(loadFixture('hello'), new Map());
    const uk = first?.phonetics.find((item) => item.audio.includes('En-uk-hello'));
    expect(uk).toMatchObject({ text: '/həˈləʊ/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:En-uk-hello.ogg' });
    expect(uk?.audio).toMatch(/\.mp3$/);
    expect(first?.phonetics.some((item) => item.text === '/hɛˈloʊ/' && item.audio === '')).toBe(true);
  });

  it('pairs a UK audio with an IPA tagged for both American and British speakers', () => {
    const [first] = toV2(
      [
        entry({
          word: 'selfie',
          sounds: [
            { ipa: '/ˈsɛlfi/', tags: ['General-American', 'Received-Pronunciation'] },
            { audio: 'En-uk-selfie.ogg', mp3_url: 'https://upload.wikimedia.org/selfie.mp3', tags: ['UK'] },
          ],
        }),
      ],
      new Map(),
    );
    expect(first?.phonetics).toEqual([
      { text: '/ˈsɛlfi/', audio: 'https://upload.wikimedia.org/selfie.mp3', sourceUrl: 'https://commons.wikimedia.org/wiki/File:En-uk-selfie.ogg' },
    ]);
  });

  it('uses the most specific gloss as the definition of a subsense', () => {
    const [first] = toV2(loadFixture('run'), new Map());
    const definitions = first?.meanings[0]?.definitions.map((item) => item.definition) ?? [];
    expect(definitions).toContain('To go at a fast pace; to move quickly.');
    expect(definitions).not.toContain('To move swiftly.');
  });

  it('prefers short usage examples over long quotations', () => {
    const result = toV2(
      [
        entry({
          word: 'test',
          senses: [{ glosses: ['A trial.'], examples: [{ text: 'A long quotation.', type: 'quotation' }, { text: 'A test.', type: 'example' }] }],
        }),
      ],
      new Map(),
    );
    expect(result[0]?.meanings[0]?.definitions[0]?.example).toBe('A test.');
  });

  it('lists synonyms and antonyms without repeating the word itself', () => {
    const result = toV2(
      [entry({ word: 'big', synonyms: [{ word: 'large' }, { word: 'big' }], antonyms: [{ word: 'small' }] })],
      new Map(),
    );
    expect(result[0]?.meanings[0]).toMatchObject({ synonyms: ['large'], antonyms: ['small'] });
  });

  it('skips senses without a gloss and parts of speech left empty', () => {
    const result = toV2([entry({ word: 'x', senses: [{ tags: ['no-gloss'], glosses: ['x'] }, { glosses: [] }] })], new Map());
    expect(result).toEqual([]);
  });

  it('omits the phonetic field when there is no IPA', () => {
    const [first] = toV2([entry({ word: 'x' })], new Map());
    expect(first).not.toHaveProperty('phonetic');
    expect(first?.phonetics).toEqual([]);
  });
});
