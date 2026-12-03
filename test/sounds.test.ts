import { describe, expect, it } from 'vitest';
import { accentsOf, summarizeSounds } from '../src/sounds.ts';
import { entry, loadFixture } from './helpers.ts';

describe('accentsOf', () => {
  it('maps dialect tags to short accent codes', () => {
    expect(accentsOf(['General-American'])).toEqual(['US']);
    expect(accentsOf(['Received-Pronunciation', 'UK'])).toEqual(['UK']);
  });

  it('keeps every accent of a pronunciation shared by several dialects', () => {
    expect(accentsOf(['General-American', 'Received-Pronunciation'])).toEqual(['US', 'UK']);
  });

  it('falls back to the Commons file name prefix', () => {
    expect(accentsOf([], 'En-au-hello.ogg')).toEqual(['AU']);
    expect(accentsOf([], 'EN-AU_ck1_blue.ogg')).toEqual(['AU']);
    expect(accentsOf([], 'LL-Q1860-hello.wav')).toEqual([]);
  });
});

describe('summarizeSounds', () => {
  it('separates pronunciations, audio, rhymes and homophones from the real hello entry', () => {
    const summary = summarizeSounds(loadFixture('hello'), new Map());
    expect(summary.pronunciations.some((item) => item.ipa === '/həˈləʊ/' && item.accents.includes('UK'))).toBe(true);
    expect(summary.audio.map((clip) => clip.file)).toContain('En-uk-hello.ogg');
    expect(summary.rhymes).toContain('-ɛləʊ');
    expect(summary.homophones.length).toBeGreaterThan(0);
  });

  it('deduplicates sounds repeated across parts of speech', () => {
    const sound = { ipa: '/bæŋk/', tags: ['US'] };
    const summary = summarizeSounds([entry({ word: 'bank', sounds: [sound] }), entry({ word: 'bank', pos: 'verb', sounds: [sound] })], new Map());
    expect(summary.pronunciations).toHaveLength(1);
  });

  it('attaches license and author from Commons metadata', () => {
    const summary = summarizeSounds(
      [entry({ word: 'bank', sounds: [{ audio: 'en-us-bank.ogg', mp3_url: 'https://example.org/a.mp3' }] })],
      new Map([['En-us-bank.ogg', { license: { name: 'CC BY-SA 3.0', url: 'https://creativecommons.org/licenses/by-sa/3.0' }, author: 'Jane' }]]),
    );
    expect(summary.audio[0]).toMatchObject({
      file: 'En-us-bank.ogg',
      accents: ['US'],
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:En-us-bank.ogg',
      license: { name: 'CC BY-SA 3.0' },
      author: 'Jane',
    });
  });
});
