import { createReadStream } from 'node:fs';
import { appendFile, mkdir, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { createInterface } from 'node:readline';
import { parseEntry } from '../kaikki/parse.ts';
import { normalizeWord, shardIndexForKey } from '../keys.ts';
import { normalizeCommonsFileName } from '../licenses.ts';

const FLUSH_THRESHOLD = 1 << 20;

export interface ShardRecord {
  key: string;
  entry: unknown;
}

export interface ShardResult {
  lines: number;
  entries: number;
  skipped: number;
  audioFiles: Set<string>;
}

export function shardFileName(index: number): string {
  return `${String(index).padStart(3, '0')}.jsonl`;
}

export async function shardDump(
  input: string,
  shardDir: string,
  shardCount: number,
  onProgress: (result: ShardResult) => void = () => undefined,
): Promise<ShardResult> {
  await rm(shardDir, { recursive: true, force: true });
  await mkdir(shardDir, { recursive: true });

  const buffers: string[][] = Array.from({ length: shardCount }, () => []);
  const sizes = new Array<number>(shardCount).fill(0);
  const result: ShardResult = { lines: 0, entries: 0, skipped: 0, audioFiles: new Set() };

  const flush = async (index: number): Promise<void> => {
    const buffer = buffers[index];
    if (buffer === undefined || buffer.length === 0) return;
    buffers[index] = [];
    sizes[index] = 0;
    await appendFile(join(shardDir, shardFileName(index)), buffer.join(''));
  };

  const lines = createInterface({ input: createReadStream(input), crlfDelay: Infinity });
  for await (const line of lines) {
    result.lines++;
    const entry = parseEntry(line);
    if (entry === null) {
      result.skipped++;
      continue;
    }
    for (const sound of entry.sounds ?? []) {
      if (sound.audio !== undefined && sound.audio !== '') result.audioFiles.add(normalizeCommonsFileName(sound.audio));
    }

    const key = normalizeWord(entry.word);
    const index = shardIndexForKey(key, shardCount);
    const record = `${JSON.stringify({ key, entry } satisfies ShardRecord)}\n`;
    buffers[index]?.push(record);
    sizes[index] = (sizes[index] ?? 0) + record.length;
    result.entries++;

    if ((sizes[index] ?? 0) >= FLUSH_THRESHOLD) await flush(index);
    if (result.lines % 100_000 === 0) onProgress(result);
  }

  for (let index = 0; index < shardCount; index++) await flush(index);
  return result;
}
