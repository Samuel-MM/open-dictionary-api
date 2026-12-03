import type { KaikkiEntry, KaikkiForm, KaikkiFormOf, KaikkiLinkage, KaikkiLinkages, KaikkiSense, LinkageKey } from '../kaikki/types.ts';
import { groupByEtymology, uniqueWords } from '../group.ts';
import type { EtymologyGroup } from '../group.ts';
import { wiktionaryUrl } from '../keys.ts';
import { WIKTIONARY_LICENSE } from '../licenses.ts';
import type { AudioMetadataIndex } from '../licenses.ts';
import { partOfSpeechName } from '../pos.ts';
import { definitionOf, hasDefinition, parentDefinitionsOf, usableExamples } from '../senses.ts';
import { summarizeSounds } from '../sounds.ts';
import type {
  V3Entry,
  V3Example,
  V3Form,
  V3Linkage,
  V3PartOfSpeech,
  V3Reference,
  V3RelationName,
  V3Relations,
  V3Response,
  V3Sense,
} from './types.ts';

const RELATION_NAMES: ReadonlyArray<readonly [LinkageKey, V3RelationName]> = [
  ['synonyms', 'synonyms'],
  ['antonyms', 'antonyms'],
  ['hypernyms', 'hypernyms'],
  ['hyponyms', 'hyponyms'],
  ['meronyms', 'meronyms'],
  ['holonyms', 'holonyms'],
  ['troponyms', 'troponyms'],
  ['coordinate_terms', 'coordinateTerms'],
  ['related', 'related'],
  ['derived', 'derived'],
];

const IGNORED_FORM_TAGS = new Set(['table-tags', 'inflection-template', 'class']);

function nonEmpty(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  return trimmed === undefined || trimmed === '' ? undefined : trimmed;
}

function nonEmptyList(values: readonly string[] | undefined): string[] | undefined {
  return values === undefined || values.length === 0 ? undefined : [...values];
}

function toLinkage(linkage: KaikkiLinkage): V3Linkage | null {
  const word = nonEmpty(linkage.word);
  if (word === undefined) return null;
  const result: V3Linkage = { word };
  const sense = nonEmpty(linkage.sense);
  const tags = nonEmptyList(linkage.tags);
  const topics = nonEmptyList(linkage.topics);
  const qualifier = nonEmpty(linkage.qualifier);
  const english = nonEmpty(linkage.english);
  const roman = nonEmpty(linkage.roman);
  if (sense !== undefined) result.sense = sense;
  if (tags !== undefined) result.tags = tags;
  if (topics !== undefined) result.topics = topics;
  if (qualifier !== undefined) result.qualifier = qualifier;
  if (english !== undefined) result.english = english;
  if (roman !== undefined) result.roman = roman;
  return result;
}

function toRelations(source: KaikkiLinkages): V3Relations {
  const relations: V3Relations = {};
  for (const [kaikkiName, name] of RELATION_NAMES) {
    const seen = new Set<string>();
    const linkages: V3Linkage[] = [];
    for (const raw of source[kaikkiName] ?? []) {
      const linkage = toLinkage(raw);
      if (linkage === null) continue;
      const identity = `${linkage.word}|${linkage.sense ?? ''}|${(linkage.tags ?? []).join(',')}`;
      if (seen.has(identity)) continue;
      seen.add(identity);
      linkages.push(linkage);
    }
    if (linkages.length > 0) relations[name] = linkages;
  }
  return relations;
}

function toExamples(sense: KaikkiSense): V3Example[] {
  return usableExamples(sense).map((example) => {
    const result: V3Example = {
      text: example.text?.trim() ?? '',
      type: example.type === 'quotation' ? 'quotation' : 'example',
    };
    const reference = nonEmpty(example.ref);
    const translation = nonEmpty(example.english ?? example.translation);
    const roman = nonEmpty(example.roman);
    if (reference !== undefined) result.reference = reference;
    if (translation !== undefined) result.translation = translation;
    if (roman !== undefined) result.roman = roman;
    return result;
  });
}

function toReferences(values: readonly KaikkiFormOf[] | undefined): V3Reference[] | undefined {
  const references: V3Reference[] = [];
  for (const value of values ?? []) {
    const word = nonEmpty(value.word);
    if (word === undefined) continue;
    const extra = nonEmpty(value.extra);
    references.push(extra === undefined ? { word } : { word, extra });
  }
  return references.length === 0 ? undefined : references;
}

function toSense(sense: KaikkiSense): V3Sense {
  const result: V3Sense = {
    definition: definitionOf(sense) ?? '',
    parentDefinitions: parentDefinitionsOf(sense),
    tags: sense.tags ?? [],
    topics: sense.topics ?? [],
    examples: toExamples(sense),
    relations: toRelations(sense),
  };
  const qualifier = nonEmpty(sense.qualifier);
  const formOf = toReferences(sense.form_of);
  const altOf = toReferences(sense.alt_of);
  if (qualifier !== undefined) result.qualifier = qualifier;
  if (formOf !== undefined) result.formOf = formOf;
  if (altOf !== undefined) result.altOf = altOf;
  return result;
}

function toForms(forms: readonly KaikkiForm[] | undefined, word: string): V3Form[] {
  const seen = new Set<string>();
  const result: V3Form[] = [];
  for (const raw of forms ?? []) {
    const form = nonEmpty(raw.form);
    const tags = [...(raw.tags ?? [])].sort();
    if (form === undefined || form === '-' || tags.some((tag) => IGNORED_FORM_TAGS.has(tag))) continue;
    if (form === word && tags.length === 0) continue;
    const identity = `${form}|${tags.join(',')}`;
    if (seen.has(identity)) continue;
    seen.add(identity);
    result.push({ form, tags });
  }
  return result;
}

function toPartOfSpeech(entry: KaikkiEntry): V3PartOfSpeech | null {
  const senses = (entry.senses ?? []).filter(hasDefinition).map(toSense);
  if (senses.length === 0) return null;
  const headword = nonEmpty(entry.head_templates?.[0]?.expansion);
  return {
    partOfSpeech: partOfSpeechName(entry.pos),
    ...(headword === undefined ? {} : { headword }),
    forms: toForms(entry.forms, entry.word),
    senses,
    relations: toRelations(entry),
  };
}

function hyphenationOf(entries: readonly KaikkiEntry[]): string[][] {
  const seen = new Set<string>();
  const result: string[][] = [];
  for (const entry of entries) {
    for (const hyphenation of entry.hyphenations ?? []) {
      const parts = (hyphenation.parts ?? []).filter((part) => part !== '');
      const identity = parts.join('\u0000');
      if (parts.length === 0 || seen.has(identity)) continue;
      seen.add(identity);
      result.push(parts);
    }
  }
  return result;
}

function toEntry(group: EtymologyGroup, metadata: AudioMetadataIndex): V3Entry | null {
  const partsOfSpeech = group.entries
    .map(toPartOfSpeech)
    .filter((part): part is V3PartOfSpeech => part !== null);
  if (partsOfSpeech.length === 0) return null;

  const sounds = summarizeSounds(group.entries, metadata);
  return {
    word: group.word,
    ...(group.etymologyNumber === undefined ? {} : { etymologyNumber: group.etymologyNumber }),
    ...(group.etymologyText === undefined ? {} : { etymology: group.etymologyText }),
    pronunciations: sounds.pronunciations,
    audio: sounds.audio,
    rhymes: sounds.rhymes,
    homophones: sounds.homophones,
    hyphenation: hyphenationOf(group.entries),
    wikipedia: [...new Set(group.entries.flatMap((entry) => entry.wikipedia ?? []))],
    partsOfSpeech,
  };
}

export function toV3(key: string, entries: readonly KaikkiEntry[], metadata: AudioMetadataIndex): V3Response | null {
  const v3Entries = groupByEtymology(entries)
    .map((group) => toEntry(group, metadata))
    .filter((entry): entry is V3Entry => entry !== null);
  if (v3Entries.length === 0) return null;
  return {
    word: key,
    entries: v3Entries,
    license: WIKTIONARY_LICENSE,
    sourceUrls: uniqueWords(entries).map(wiktionaryUrl),
  };
}
