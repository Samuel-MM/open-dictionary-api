import { describe, expect, it } from 'vitest';
import { cleanEtymology } from '../src/etymology.ts';

describe('cleanEtymology', () => {
  it('removes the plain text etymology tree before the real text', () => {
    const text = [
      'Etymology tree',
      'Proto-Indo-European *swé?',
      'Proto-Indo-European *selbʰ-der.',
      'Old English self',
      '▲',
      'Old Norse bóndibor.',
      'English selfie',
      'From self + -ie. Attested since 2002, originally Australian English.',
    ].join('\n');
    expect(cleanEtymology(text)).toBe('From self + -ie. Attested since 2002, originally Australian English.');
  });

  it('treats derivation markers glued to a term as part of the tree', () => {
    const text = [
      'Etymology tree',
      'Ancient Greek μετᾰ́ (metắ)',
      'Ancient Greek μετᾰ- (metă-)lbor.',
      'English meta-',
      'English metafunction',
      'From meta- + function.',
    ].join('\n');
    expect(cleanEtymology(text)).toBe('From meta- + function.');
  });

  it('keeps every paragraph after the tree', () => {
    const text = 'Etymology tree\nOld English hūs\nEnglish husband\nInherited from Middle English husbonde.\nBy surface analysis, house + bond.';
    expect(cleanEtymology(text)).toBe('Inherited from Middle English husbonde.\nBy surface analysis, house + bond.');
  });

  it('leaves etymologies without a tree untouched', () => {
    expect(cleanEtymology('First attested in 1826.')).toBe('First attested in 1826.');
  });

  it('returns nothing for empty text', () => {
    expect(cleanEtymology(undefined)).toBeUndefined();
    expect(cleanEtymology('  ')).toBeUndefined();
  });
});
