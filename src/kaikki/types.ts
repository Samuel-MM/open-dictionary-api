export interface KaikkiExample {
  text?: string;
  type?: string;
  ref?: string;
  english?: string;
  translation?: string;
  roman?: string;
  note?: string;
}

export interface KaikkiLinkage {
  word?: string;
  sense?: string;
  tags?: string[];
  topics?: string[];
  qualifier?: string;
  english?: string;
  roman?: string;
  alt?: string;
}

export interface KaikkiFormOf {
  word?: string;
  extra?: string;
}

export interface KaikkiTranslation {
  lang?: string;
  code?: string;
  lang_code?: string;
  word?: string;
  roman?: string;
  sense?: string;
  tags?: string[];
  note?: string;
  alt?: string;
  english?: string;
}

export const LINKAGE_KEYS = [
  'synonyms',
  'antonyms',
  'hypernyms',
  'hyponyms',
  'meronyms',
  'holonyms',
  'troponyms',
  'coordinate_terms',
  'related',
  'derived',
] as const;

export type LinkageKey = (typeof LINKAGE_KEYS)[number];

export type KaikkiLinkages = Partial<Record<LinkageKey, KaikkiLinkage[]>>;

export interface KaikkiSense extends KaikkiLinkages {
  id?: string;
  glosses?: string[];
  raw_glosses?: string[];
  tags?: string[];
  topics?: string[];
  qualifier?: string;
  examples?: KaikkiExample[];
  form_of?: KaikkiFormOf[];
  alt_of?: KaikkiFormOf[];
  translations?: KaikkiTranslation[];
  wikipedia?: string[];
}

export interface KaikkiSound {
  ipa?: string;
  enpr?: string;
  audio?: string;
  ogg_url?: string;
  mp3_url?: string;
  tags?: string[];
  note?: string;
  rhymes?: string;
  homophone?: string;
  text?: string;
  other?: string;
}

export interface KaikkiForm {
  form?: string;
  tags?: string[];
  source?: string;
}

export interface KaikkiHeadTemplate {
  name?: string;
  expansion?: string;
}

export interface KaikkiHyphenation {
  parts?: string[];
}

export interface KaikkiEntry extends KaikkiLinkages {
  word: string;
  pos: string;
  lang_code?: string;
  etymology_number?: number;
  etymology_text?: string;
  senses?: KaikkiSense[];
  sounds?: KaikkiSound[];
  forms?: KaikkiForm[];
  head_templates?: KaikkiHeadTemplate[];
  hyphenations?: KaikkiHyphenation[];
  translations?: KaikkiTranslation[];
  wikipedia?: string[];
}
