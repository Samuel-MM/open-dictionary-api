export interface License {
  name: string;
  url?: string;
}

export interface Linkage {
  word: string;
  sense?: string;
  tags?: string[];
}

export type RelationName =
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

export type Relations = Partial<Record<RelationName, Linkage[]>>;

export interface Example {
  text: string;
  type: 'example' | 'quotation';
  reference?: string;
  translation?: string;
}

export interface Sense {
  definition: string;
  parentDefinitions: string[];
  tags: string[];
  topics: string[];
  qualifier?: string;
  examples: Example[];
  relations: Relations;
}

export interface Form {
  form: string;
  tags: string[];
}

export interface PartOfSpeech {
  partOfSpeech: string;
  headword?: string;
  forms: Form[];
  senses: Sense[];
  relations: Relations;
}

export interface Pronunciation {
  ipa?: string;
  enpr?: string;
  accents: string[];
  tags: string[];
  note?: string;
}

export interface AudioClip {
  file: string;
  mp3Url?: string;
  oggUrl?: string;
  accents: string[];
  tags: string[];
  sourceUrl: string;
  license?: License;
  author?: string;
}

export interface Entry {
  word: string;
  etymologyNumber?: number;
  etymology?: string;
  pronunciations: Pronunciation[];
  audio: AudioClip[];
  rhymes: string[];
  homophones: string[];
  hyphenation: string[][];
  partsOfSpeech: PartOfSpeech[];
}

export interface EntryResponse {
  word: string;
  entries: Entry[];
  license: License;
  sourceUrls: string[];
}

export interface Translation {
  word: string;
  partOfSpeech: string;
  sense?: string;
  language: string;
  languageCode: string;
  translation: string;
  roman?: string;
  tags?: string[];
}

export interface TranslationsResponse {
  word: string;
  translations: Translation[];
  license: License;
  sourceUrls: string[];
}
