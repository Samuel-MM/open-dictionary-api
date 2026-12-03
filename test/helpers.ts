import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseEntry } from '../src/kaikki/parse.ts';
import type { KaikkiEntry } from '../src/kaikki/types.ts';

export function loadFixture(name: string): KaikkiEntry[] {
  return readFileSync(join(import.meta.dirname, 'fixtures', `${name}.jsonl`), 'utf8')
    .split('\n')
    .map(parseEntry)
    .filter((entry): entry is KaikkiEntry => entry !== null);
}

export function entry(overrides: Partial<KaikkiEntry> & Pick<KaikkiEntry, 'word'>): KaikkiEntry {
  return { pos: 'noun', senses: [{ glosses: ['A test sense.'] }], ...overrides };
}
