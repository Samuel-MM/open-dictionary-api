import { cleanEtymology } from './etymology.ts';
import type { KaikkiEntry } from './kaikki/types.ts';

export interface EtymologyGroup {
  word: string;
  etymologyNumber?: number;
  etymologyText?: string;
  entries: KaikkiEntry[];
}

export function orderForKey(key: string, entries: readonly KaikkiEntry[]): KaikkiEntry[] {
  return entries
    .map((entry, index) => ({ entry, index, exact: entry.word === key ? 0 : 1 }))
    .sort((left, right) => left.exact - right.exact || left.index - right.index)
    .map(({ entry }) => entry);
}

export function groupByEtymology(entries: readonly KaikkiEntry[]): EtymologyGroup[] {
  const groups = new Map<string, EtymologyGroup>();
  for (const entry of entries) {
    const groupKey = `${entry.word}\u0000${entry.etymology_number ?? 0}`;
    let group = groups.get(groupKey);
    if (group === undefined) {
      group = { word: entry.word, entries: [] };
      if (entry.etymology_number !== undefined) group.etymologyNumber = entry.etymology_number;
      groups.set(groupKey, group);
    }
    if (group.etymologyText === undefined) {
      const etymology = cleanEtymology(entry.etymology_text);
      if (etymology !== undefined) group.etymologyText = etymology;
    }
    group.entries.push(entry);
  }
  return [...groups.values()];
}

export function uniqueWords(entries: readonly KaikkiEntry[]): string[] {
  return [...new Set(entries.map((entry) => entry.word))];
}
