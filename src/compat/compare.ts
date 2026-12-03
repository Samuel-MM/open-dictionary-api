import type { V2Entry } from '../v2/types.ts';

export interface ResponseSummary {
  entries: number;
  partsOfSpeech: string[];
  definitions: number;
  examples: number;
  phoneticTexts: number;
  audio: number;
}

export interface WordComparison {
  word: string;
  status: 'both' | 'only-ours' | 'only-theirs' | 'neither';
  ours?: ResponseSummary;
  theirs?: ResponseSummary;
  definitionRecall?: number;
  missingPartsOfSpeech: string[];
  missingPhonetic: boolean;
  missingAudio: boolean;
}

export interface CompatSummary {
  words: number;
  both: number;
  onlyOurs: number;
  onlyTheirs: number;
  neither: number;
  averageDefinitionRecall: number;
  wordsMissingPartsOfSpeech: number;
  wordsMissingPhonetic: number;
  wordsMissingAudio: number;
  oursMoreDefinitions: number;
  oursMoreExamples: number;
}

export function normalizeDefinition(text: string): string {
  return text
    .normalize('NFC')
    .toLocaleLowerCase('en')
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[.;:,\s]+$/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function summarize(entries: readonly V2Entry[]): ResponseSummary {
  const meanings = entries.flatMap((entry) => entry.meanings);
  const definitions = meanings.flatMap((meaning) => meaning.definitions);
  const phonetics = entries.flatMap((entry) => entry.phonetics);
  return {
    entries: entries.length,
    partsOfSpeech: [...new Set(meanings.map((meaning) => meaning.partOfSpeech))].sort(),
    definitions: definitions.length,
    examples: definitions.filter((definition) => definition.example !== undefined).length,
    phoneticTexts: phonetics.filter((phonetic) => phonetic.text !== undefined && phonetic.text !== '').length,
    audio: phonetics.filter((phonetic) => phonetic.audio !== '').length,
  };
}

function definitionTexts(entries: readonly V2Entry[]): Set<string> {
  return new Set(
    entries.flatMap((entry) => entry.meanings.flatMap((meaning) => meaning.definitions.map((item) => normalizeDefinition(item.definition)))),
  );
}

export function compareWord(word: string, ours: readonly V2Entry[] | null, theirs: readonly V2Entry[] | null): WordComparison {
  if (ours === null || theirs === null) {
    const status = ours === null ? (theirs === null ? 'neither' : 'only-theirs') : 'only-ours';
    const comparison: WordComparison = { word, status, missingPartsOfSpeech: [], missingPhonetic: false, missingAudio: false };
    if (ours !== null) comparison.ours = summarize(ours);
    if (theirs !== null) comparison.theirs = summarize(theirs);
    return comparison;
  }

  const oursSummary = summarize(ours);
  const theirsSummary = summarize(theirs);
  const ourDefinitions = definitionTexts(ours);
  const theirDefinitions = [...definitionTexts(theirs)];
  const matched = theirDefinitions.filter((definition) => ourDefinitions.has(definition)).length;

  return {
    word,
    status: 'both',
    ours: oursSummary,
    theirs: theirsSummary,
    definitionRecall: theirDefinitions.length === 0 ? 1 : matched / theirDefinitions.length,
    missingPartsOfSpeech: theirsSummary.partsOfSpeech.filter((pos) => !oursSummary.partsOfSpeech.includes(pos)),
    missingPhonetic: theirsSummary.phoneticTexts > 0 && oursSummary.phoneticTexts === 0,
    missingAudio: theirsSummary.audio > 0 && oursSummary.audio === 0,
  };
}

export function summarizeComparisons(comparisons: readonly WordComparison[]): CompatSummary {
  const both = comparisons.filter((item) => item.status === 'both');
  const recall = both.reduce((total, item) => total + (item.definitionRecall ?? 0), 0);
  return {
    words: comparisons.length,
    both: both.length,
    onlyOurs: comparisons.filter((item) => item.status === 'only-ours').length,
    onlyTheirs: comparisons.filter((item) => item.status === 'only-theirs').length,
    neither: comparisons.filter((item) => item.status === 'neither').length,
    averageDefinitionRecall: both.length === 0 ? 0 : Number((recall / both.length).toFixed(4)),
    wordsMissingPartsOfSpeech: both.filter((item) => item.missingPartsOfSpeech.length > 0).length,
    wordsMissingPhonetic: both.filter((item) => item.missingPhonetic).length,
    wordsMissingAudio: both.filter((item) => item.missingAudio).length,
    oursMoreDefinitions: both.filter((item) => (item.ours?.definitions ?? 0) >= (item.theirs?.definitions ?? 0)).length,
    oursMoreExamples: both.filter((item) => (item.ours?.examples ?? 0) >= (item.theirs?.examples ?? 0)).length,
  };
}
