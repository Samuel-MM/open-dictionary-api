import type { License } from '../licenses.ts';
import type { AudioClip, Pronunciation } from '../sounds.ts';

export type V3RelationName =
  | 'synonyms'
  | 'antonyms'
  | 'hypernyms'
  | 'hyponyms'
  | 'meronyms'
  | 'holonyms'
  | 'troponyms'
  | 'coordinateTerms'
  | 'related'
  | 'derived';

export interface V3Linkage {
  word: string;
  sense?: string;
  tags?: string[];
  topics?: string[];
  qualifier?: string;
  english?: string;
  roman?: string;
}

export type V3Relations = Partial<Record<V3RelationName, V3Linkage[]>>;

export interface V3Example {
  text: string;
  type: 'example' | 'quotation';
  reference?: string;
  translation?: string;
  roman?: string;
}

export interface V3Reference {
  word: string;
  extra?: string;
}

export interface V3Sense {
  definition: string;
  parentDefinitions: string[];
  tags: string[];
  topics: string[];
  qualifier?: string;
  examples: V3Example[];
  relations: V3Relations;
  formOf?: V3Reference[];
  altOf?: V3Reference[];
}

export interface V3Form {
  form: string;
  tags: string[];
}

export interface V3PartOfSpeech {
  partOfSpeech: string;
  headword?: string;
  forms: V3Form[];
  senses: V3Sense[];
  relations: V3Relations;
}

export interface V3Entry {
  word: string;
  etymologyNumber?: number;
  etymology?: string;
  pronunciations: Pronunciation[];
  audio: AudioClip[];
  rhymes: string[];
  homophones: string[];
  hyphenation: string[][];
  wikipedia: string[];
  partsOfSpeech: V3PartOfSpeech[];
}

export interface V3Response {
  word: string;
  entries: V3Entry[];
  license: License;
  sourceUrls: string[];
}

export interface V3Translation {
  word: string;
  partOfSpeech: string;
  sense?: string;
  language: string;
  languageCode: string;
  translation: string;
  roman?: string;
  tags?: string[];
  note?: string;
}

export interface V3TranslationsResponse {
  word: string;
  translations: V3Translation[];
  license: License;
  sourceUrls: string[];
}
