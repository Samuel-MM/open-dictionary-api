import type { KaikkiEntry } from './types.ts';

const ENTRY_DROPPED_KEYS = [
  'categories',
  'etymology_templates',
  'etymology_links',
  'descendants',
  'inflection_templates',
  'info_templates',
  'original_title',
  'redirects',
  'abbreviations',
] as const;

const SENSE_DROPPED_KEYS = [
  'links',
  'categories',
  'senseid',
  'wikidata',
  'attestations',
  'info_templates',
  'head_nr',
  'raw_tags',
] as const;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function slimSense(sense: unknown): unknown {
  if (!isRecord(sense)) return sense;
  for (const key of SENSE_DROPPED_KEYS) Reflect.deleteProperty(sense, key);
  if (Array.isArray(sense.examples)) {
    for (const example of sense.examples) {
      if (isRecord(example)) {
        Reflect.deleteProperty(example, 'bold_text_offsets');
        Reflect.deleteProperty(example, 'bold_english_offsets');
        Reflect.deleteProperty(example, 'bold_roman_offsets');
        Reflect.deleteProperty(example, 'bold_translation_offsets');
      }
    }
  }
  return sense;
}

function slimHeadTemplates(value: unknown): unknown {
  if (!Array.isArray(value)) return value;
  return value.filter(isRecord).map((template) => ({ name: template.name, expansion: template.expansion }));
}

export function parseEntry(line: string): KaikkiEntry | null {
  const trimmed = line.trim();
  if (trimmed === '') return null;

  let raw: unknown;
  try {
    raw = JSON.parse(trimmed);
  } catch {
    return null;
  }

  if (!isRecord(raw)) return null;
  if (typeof raw.word !== 'string' || raw.word.trim() === '') return null;
  if (typeof raw.pos !== 'string') return null;
  if (raw.lang_code !== undefined && raw.lang_code !== 'en') return null;

  for (const key of ENTRY_DROPPED_KEYS) Reflect.deleteProperty(raw, key);
  if (raw.etymology_number !== undefined) {
    const etymologyNumber = Number(raw.etymology_number);
    if (Number.isInteger(etymologyNumber) && etymologyNumber > 0) raw.etymology_number = etymologyNumber;
    else Reflect.deleteProperty(raw, 'etymology_number');
  }
  if (Array.isArray(raw.senses)) raw.senses = raw.senses.map(slimSense);
  if (raw.head_templates !== undefined) raw.head_templates = slimHeadTemplates(raw.head_templates);

  return raw as unknown as KaikkiEntry;
}
