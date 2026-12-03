import type { License } from '../licenses.ts';

export interface V2Phonetic {
  text?: string;
  audio: string;
  sourceUrl?: string;
  license?: License;
}

export interface V2Definition {
  definition: string;
  synonyms: string[];
  antonyms: string[];
  example?: string;
}

export interface V2Meaning {
  partOfSpeech: string;
  definitions: V2Definition[];
  synonyms: string[];
  antonyms: string[];
}

export interface V2Entry {
  word: string;
  phonetic?: string;
  phonetics: V2Phonetic[];
  meanings: V2Meaning[];
  license: License;
  sourceUrls: string[];
}
