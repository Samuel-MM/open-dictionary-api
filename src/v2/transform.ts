import type { KaikkiEntry } from '../kaikki/types.ts';
import { groupByEtymology } from '../group.ts';
import type { EtymologyGroup } from '../group.ts';
import { wiktionaryUrl } from '../keys.ts';
import { WIKTIONARY_LICENSE } from '../licenses.ts';
import type { AudioMetadataIndex } from '../licenses.ts';
import { partOfSpeechName } from '../pos.ts';
import { definitionOf, firstExampleText, hasDefinition, linkageWords } from '../senses.ts';
import { summarizeSounds } from '../sounds.ts';
import type { Pronunciation, SoundSummary } from '../sounds.ts';
import type { V2Definition, V2Entry, V2Meaning, V2Phonetic } from './types.ts';

function toPhonetics(sounds: SoundSummary): V2Phonetic[] {
  const ipas = sounds.pronunciations.filter((item): item is Pronunciation & { ipa: string } => item.ipa !== undefined);
  const used = new Set<Pronunciation>();
  const coveredAccents = new Set<string>();
  const phonetics: V2Phonetic[] = [];

  for (const clip of sounds.audio) {
    const audio = clip.mp3Url ?? clip.oggUrl ?? '';
    const candidates = ipas.filter((item) => item.accents.some((accent) => clip.accents.includes(accent)));
    const match = candidates.find((item) => !used.has(item)) ?? candidates[0];
    const phonetic: V2Phonetic = match === undefined ? { audio } : { text: match.ipa, audio };
    if (match !== undefined) {
      used.add(match);
      for (const accent of clip.accents) coveredAccents.add(accent);
    }
    phonetic.sourceUrl = clip.sourceUrl;
    if (clip.license !== undefined) phonetic.license = clip.license;
    phonetics.push(phonetic);
  }

  for (const item of ipas) {
    if (used.has(item)) continue;
    const accents = item.accents.length === 0 ? [''] : item.accents;
    if (accents.every((accent) => coveredAccents.has(accent))) continue;
    for (const accent of accents) coveredAccents.add(accent);
    phonetics.push({ text: item.ipa, audio: '' });
  }

  return phonetics;
}

function toMeaning(entry: KaikkiEntry): V2Meaning | null {
  const definitions: V2Definition[] = [];
  for (const sense of entry.senses ?? []) {
    if (!hasDefinition(sense)) continue;
    const definition: V2Definition = {
      definition: definitionOf(sense) ?? '',
      synonyms: linkageWords(sense.synonyms, entry.word),
      antonyms: linkageWords(sense.antonyms, entry.word),
    };
    const example = firstExampleText(sense);
    if (example !== undefined) definition.example = example;
    definitions.push(definition);
  }
  if (definitions.length === 0) return null;

  return {
    partOfSpeech: partOfSpeechName(entry.pos),
    definitions,
    synonyms: linkageWords(entry.synonyms, entry.word),
    antonyms: linkageWords(entry.antonyms, entry.word),
  };
}

function toEntry(group: EtymologyGroup, metadata: AudioMetadataIndex): V2Entry | null {
  const meanings = group.entries.map(toMeaning).filter((meaning): meaning is V2Meaning => meaning !== null);
  if (meanings.length === 0) return null;

  const sounds = summarizeSounds(group.entries, metadata);
  const phonetic = sounds.pronunciations.find((item) => item.ipa !== undefined)?.ipa;
  return {
    word: group.word,
    ...(phonetic === undefined ? {} : { phonetic }),
    phonetics: toPhonetics(sounds),
    meanings,
    license: WIKTIONARY_LICENSE,
    sourceUrls: [wiktionaryUrl(group.word)],
  };
}

export function toV2(entries: readonly KaikkiEntry[], metadata: AudioMetadataIndex): V2Entry[] {
  return groupByEtymology(entries)
    .map((group) => toEntry(group, metadata))
    .filter((entry): entry is V2Entry => entry !== null);
}
