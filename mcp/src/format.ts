import type { Entry, EntryResponse, Linkage, PartOfSpeech, Relations, Sense, TranslationsResponse } from './types.ts';

const ETYMOLOGY_MAX_CHARS = 500;
const EXAMPLE_MAX_CHARS = 240;
const EXAMPLES_PER_SENSE = 2;
const RELATED_PER_SENSE = 8;
const RELATED_PER_PART = 12;
const FORMS_PER_PART = 8;
const IPA_IN_SUMMARY = 3;
const PRONUNCIATIONS_MAX = 20;
const AUDIO_MAX = 10;

export interface DefineOptions {
  partOfSpeech?: string | undefined;
  maxSenses: number;
  includeEtymology: boolean;
}

export interface SenseSummary {
  definition: string;
  labels?: string[];
  examples?: string[];
  synonyms?: string[];
  antonyms?: string[];
}

export interface PartSummary {
  partOfSpeech: string;
  forms?: string[];
  senses: SenseSummary[];
  synonyms?: string[];
  antonyms?: string[];
  sensesShown: number;
  sensesTotal: number;
}

export interface EntrySummary {
  etymology?: string;
  partsOfSpeech: PartSummary[];
}

export interface DefineResult {
  word: string;
  pronunciation?: string[];
  entries: EntrySummary[];
  note?: string;
  source?: string;
  license: string;
}

export type DefineOutcome =
  | { kind: 'ok'; result: DefineResult }
  | { kind: 'noPartOfSpeech'; available: string[] };

function truncate(text: string, max: number): string {
  if (text.length <= max) return text;
  return `${text.slice(0, max).trimEnd()}…`;
}

function unique(values: string[]): string[] {
  return [...new Set(values.filter((value) => value.trim() !== ''))];
}

function withOptional<T extends object>(base: T, extras: Record<string, unknown>): T {
  const result: Record<string, unknown> = { ...(base as Record<string, unknown>) };
  for (const [key, value] of Object.entries(extras)) {
    if (value === undefined) continue;
    if (Array.isArray(value) && value.length === 0) continue;
    result[key] = value;
  }
  return result as T;
}

function words(relations: Relations, name: 'synonyms' | 'antonyms', limit: number): string[] {
  return unique((relations[name] ?? []).map((linkage: Linkage) => linkage.word)).slice(0, limit);
}

function summarizeSense(sense: Sense): SenseSummary {
  const examples = [...sense.examples]
    .sort((a, b) => Number(a.type === 'quotation') - Number(b.type === 'quotation'))
    .slice(0, EXAMPLES_PER_SENSE)
    .map((example) => truncate(example.text, EXAMPLE_MAX_CHARS));
  return withOptional<SenseSummary>(
    { definition: sense.definition },
    {
      labels: unique([...sense.tags, ...(sense.qualifier ? [sense.qualifier] : []), ...sense.topics]),
      examples,
      synonyms: words(sense.relations, 'synonyms', RELATED_PER_SENSE),
      antonyms: words(sense.relations, 'antonyms', RELATED_PER_SENSE),
    },
  );
}

function summarizeForm(form: { form: string; tags: string[] }): string {
  return form.tags.length > 0 ? `${form.form} (${form.tags.join(', ')})` : form.form;
}

function summarizePart(part: PartOfSpeech, maxSenses: number): PartSummary {
  const senses = part.senses.filter((sense) => sense.definition.trim() !== '');
  const shown = senses.slice(0, maxSenses).map(summarizeSense);
  return withOptional<PartSummary>(
    { partOfSpeech: part.partOfSpeech, senses: shown, sensesShown: shown.length, sensesTotal: senses.length },
    {
      forms: unique(part.forms.map(summarizeForm)).slice(0, FORMS_PER_PART),
      synonyms: words(part.relations, 'synonyms', RELATED_PER_PART),
      antonyms: words(part.relations, 'antonyms', RELATED_PER_PART),
    },
  );
}

function accentLabel(item: { accents: string[]; tags: string[] }): string {
  return (item.accents.length > 0 ? item.accents : item.tags).join(', ');
}

function isPartial(ipa: string): boolean {
  return ipa.includes('-/') || ipa.startsWith('/-');
}

function plural(count: number, one: string, many: string): string {
  return `${count} ${count === 1 ? one : many}`;
}

function summaryIpa(entries: Entry[]): string[] {
  const labelled = entries.flatMap((entry) =>
    entry.pronunciations
      .filter((pronunciation) => pronunciation.ipa && !isPartial(pronunciation.ipa))
      .map((pronunciation) => {
        const accent = accentLabel(pronunciation);
        return accent ? `${pronunciation.ipa ?? ''} (${accent})` : (pronunciation.ipa ?? '');
      }),
  );
  return unique(labelled).slice(0, IPA_IN_SUMMARY);
}

function matchesPart(part: PartOfSpeech, wanted: string): boolean {
  return part.partOfSpeech.toLowerCase() === wanted.trim().toLowerCase();
}

export function defineWord(response: EntryResponse, options: DefineOptions): DefineOutcome {
  const wanted = options.partOfSpeech?.trim();
  const entries = response.entries
    .map((entry) => ({
      entry,
      parts: wanted ? entry.partsOfSpeech.filter((part) => matchesPart(part, wanted)) : entry.partsOfSpeech,
    }))
    .filter(({ parts }) => parts.length > 0);

  if (entries.length === 0) {
    return {
      kind: 'noPartOfSpeech',
      available: unique(response.entries.flatMap((entry) => entry.partsOfSpeech.map((part) => part.partOfSpeech))),
    };
  }

  const summaries = entries.map(({ entry, parts }) =>
    withOptional<EntrySummary>(
      { partsOfSpeech: parts.map((part) => summarizePart(part, options.maxSenses)) },
      { etymology: options.includeEtymology && entry.etymology ? truncate(entry.etymology, ETYMOLOGY_MAX_CHARS) : undefined },
    ),
  );

  const hidden = summaries
    .flatMap((summary) => summary.partsOfSpeech)
    .reduce((total, part) => total + part.sensesTotal - part.sensesShown, 0);

  return {
    kind: 'ok',
    result: withOptional<DefineResult>(
      { word: response.word, entries: summaries, license: response.license.name },
      {
        pronunciation: summaryIpa(response.entries),
        note:
          hidden > 0
            ? `${plural(hidden, 'more sense is', 'more senses are')} not shown. Raise max_senses or pass part_of_speech to see them.`
            : undefined,
        source: response.sourceUrls[0],
      },
    ),
  };
}

export interface PronunciationResult {
  word: string;
  pronunciations: { ipa?: string; enpr?: string; accent?: string }[];
  audio: { url: string; accent?: string; license?: string; author?: string; source: string }[];
  rhymes?: string[];
  homophones?: string[];
  hyphenation?: string[];
  license: string;
}

export function pronounceWord(response: EntryResponse): PronunciationResult {
  const seen = new Set<string>();
  const pronunciations: PronunciationResult['pronunciations'] = [];
  for (const pronunciation of response.entries.flatMap((entry) => entry.pronunciations)) {
    if (pronunciation.ipa && isPartial(pronunciation.ipa)) continue;
    if (!pronunciation.ipa && !pronunciation.enpr) continue;
    const accent = accentLabel(pronunciation);
    const key = `${pronunciation.ipa ?? ''}|${pronunciation.enpr ?? ''}|${accent}`;
    if (seen.has(key)) continue;
    seen.add(key);
    pronunciations.push(
      withOptional({}, { ipa: pronunciation.ipa, enpr: pronunciation.enpr, accent: accent || undefined }),
    );
  }

  const files = new Set<string>();
  const audio: PronunciationResult['audio'] = [];
  for (const clip of response.entries.flatMap((entry) => entry.audio)) {
    const url = clip.mp3Url ?? clip.oggUrl;
    if (!url || files.has(clip.file)) continue;
    files.add(clip.file);
    audio.push(
      withOptional(
        { url, source: clip.sourceUrl },
        { accent: accentLabel(clip) || undefined, license: clip.license?.name, author: clip.author },
      ),
    );
  }

  return withOptional<PronunciationResult>(
    {
      word: response.word,
      pronunciations: pronunciations.slice(0, PRONUNCIATIONS_MAX),
      audio: audio.slice(0, AUDIO_MAX),
      license: response.license.name,
    },
    {
      rhymes: unique(response.entries.flatMap((entry) => entry.rhymes)),
      homophones: unique(response.entries.flatMap((entry) => entry.homophones)),
      hyphenation: unique(response.entries.flatMap((entry) => entry.hyphenation.map((parts) => parts.join('·')))),
    },
  );
}

export interface TranslateOptions {
  language?: string | undefined;
  partOfSpeech?: string | undefined;
  maxResults: number;
}

export interface TranslateResult {
  word: string;
  translations: {
    language: string;
    languageCode: string;
    translation: string;
    roman?: string;
    partOfSpeech: string;
    sense?: string;
    tags?: string[];
  }[];
  shown: number;
  total: number;
  note?: string;
  availableLanguages?: string[];
  license: string;
}

export type TranslateOutcome = { kind: 'ok'; result: TranslateResult } | { kind: 'noLanguage' };

export function translateWord(response: TranslationsResponse, options: TranslateOptions): TranslateOutcome {
  const wantedPart = options.partOfSpeech?.trim().toLowerCase();
  let items = wantedPart
    ? response.translations.filter((item) => item.partOfSpeech.toLowerCase() === wantedPart)
    : response.translations;

  const language = options.language?.trim().toLowerCase();
  if (language) {
    const exact = items.filter(
      (item) => item.language.toLowerCase() === language || item.languageCode.toLowerCase() === language,
    );
    items = exact.length > 0 ? exact : items.filter((item) => item.language.toLowerCase().includes(language));
    if (items.length === 0) return { kind: 'noLanguage' };
  }

  const shown = items.slice(0, options.maxResults).map((item) =>
    withOptional<TranslateResult['translations'][number]>(
      {
        language: item.language,
        languageCode: item.languageCode,
        translation: item.translation,
        partOfSpeech: item.partOfSpeech,
      },
      { roman: item.roman, sense: item.sense, tags: item.tags },
    ),
  );

  return {
    kind: 'ok',
    result: withOptional<TranslateResult>(
      { word: response.word, translations: shown, shown: shown.length, total: items.length, license: response.license.name },
      {
        note:
          items.length > shown.length
            ? `${plural(items.length - shown.length, 'more translation is', 'more translations are')} not shown. Pass language to filter or raise max_results.`
            : undefined,
        availableLanguages: language ? undefined : unique(items.map((item) => item.language)).sort(),
      },
    ),
  };
}
