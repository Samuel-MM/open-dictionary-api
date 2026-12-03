import { describe, expect, it } from 'vitest';
import { compareWord, normalizeDefinition, summarizeComparisons } from '../src/compat/compare.ts';
import { WIKTIONARY_LICENSE } from '../src/licenses.ts';
import type { V2Entry } from '../src/v2/types.ts';

function response(partOfSpeech: string, definitions: string[], audio = ''): V2Entry[] {
  return [
    {
      word: 'w',
      phonetics: [{ text: '/w/', audio }],
      meanings: [{ partOfSpeech, definitions: definitions.map((definition) => ({ definition, synonyms: [], antonyms: [] })), synonyms: [], antonyms: [] }],
      license: WIKTIONARY_LICENSE,
      sourceUrls: [],
    },
  ];
}

describe('compareWord', () => {
  it('measures how many of their definitions we also have', () => {
    const result = compareWord('w', response('noun', ['A thing.', 'Other']), response('noun', ['a  thing', 'Missing.']));
    expect(result.status).toBe('both');
    expect(result.definitionRecall).toBe(0.5);
  });

  it('flags missing parts of speech and audio', () => {
    const result = compareWord('w', response('noun', ['A.']), response('verb', ['A.'], 'https://x/a.mp3'));
    expect(result.missingPartsOfSpeech).toEqual(['verb']);
    expect(result.missingAudio).toBe(true);
  });

  it('reports which side is missing the word', () => {
    expect(compareWord('w', null, response('noun', ['A.'])).status).toBe('only-theirs');
    expect(compareWord('w', response('noun', ['A.']), null).status).toBe('only-ours');
    expect(compareWord('w', null, null).status).toBe('neither');
  });
});

describe('summarizeComparisons', () => {
  it('averages the recall over words both sides know', () => {
    const summary = summarizeComparisons([
      compareWord('a', response('noun', ['A.']), response('noun', ['A.'])),
      compareWord('b', response('noun', ['B.']), response('noun', ['C.'])),
      compareWord('c', null, response('noun', ['A.'])),
    ]);
    expect(summary).toMatchObject({ words: 3, both: 2, onlyTheirs: 1, averageDefinitionRecall: 0.5 });
  });
});

describe('normalizeDefinition', () => {
  it('ignores case, curly quotes and trailing punctuation', () => {
    expect(normalizeDefinition('Someone’s  Arrival.')).toBe("someone's arrival");
  });
});
