import { mkdir, readFile, readdir, unlink, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { orderForKey } from '../group.ts';
import type { KaikkiEntry } from '../kaikki/types.ts';
import { fileNameForKey } from '../keys.ts';
import type { AudioMetadataIndex } from '../licenses.ts';
import { ROUTES } from '../paths.ts';
import type { RouteName } from '../paths.ts';
import { toV2 } from '../v2/transform.ts';
import { toTranslations } from '../v3/translations.ts';
import { toV3 } from '../v3/transform.ts';
import { NOT_FOUND_BODIES } from '../errors.ts';
import type { ShardRecord } from './shard.ts';

const WRITE_BATCH_SIZE = 128;
const LARGEST_FILES_TRACKED = 15;

export interface RouteStats {
  files: number;
  bytes: number;
  largest: Array<{ key: string; bytes: number }>;
}

export interface BuildStats {
  keys: number;
  entries: number;
  keysWithoutDefinitions: number;
  keysWithUnsafeFileNames: number;
  audioClips: number;
  audioClipsWithLicense: number;
  staleFilesRemoved: number;
  routes: Record<RouteName, RouteStats>;
}

export interface BuiltKey {
  key: string;
  files: Partial<Record<RouteName, string>>;
  audioClips: number;
  audioClipsWithLicense: number;
}

function emptyRouteStats(): RouteStats {
  return { files: 0, bytes: 0, largest: [] };
}

export function buildKey(key: string, entries: readonly KaikkiEntry[], metadata: AudioMetadataIndex): BuiltKey | null {
  const ordered = orderForKey(key, entries);
  const v3 = toV3(key, ordered, metadata);
  if (v3 === null) return null;

  const clips = v3.entries.flatMap((entry) => entry.audio);
  const files: BuiltKey['files'] = {
    v2: JSON.stringify(toV2(ordered, metadata)),
    v3: JSON.stringify(v3),
  };
  const translations = toTranslations(key, ordered);
  if (translations !== null) files.translations = JSON.stringify(translations);

  return {
    key,
    files,
    audioClips: clips.length,
    audioClipsWithLicense: clips.filter((clip) => clip.license !== undefined).length,
  };
}

function track(stats: RouteStats, key: string, bytes: number): void {
  stats.files++;
  stats.bytes += bytes;
  const smallest = stats.largest[stats.largest.length - 1];
  if (stats.largest.length < LARGEST_FILES_TRACKED || (smallest !== undefined && bytes > smallest.bytes)) {
    stats.largest.push({ key, bytes });
    stats.largest.sort((left, right) => right.bytes - left.bytes);
    stats.largest.length = Math.min(stats.largest.length, LARGEST_FILES_TRACKED);
  }
}

export async function readShard(path: string): Promise<Map<string, KaikkiEntry[]>> {
  const groups = new Map<string, KaikkiEntry[]>();
  const content = await readFile(path, 'utf8');
  for (const line of content.split('\n')) {
    if (line === '') continue;
    const record = JSON.parse(line) as ShardRecord;
    const entry = record.entry as KaikkiEntry;
    const group = groups.get(record.key);
    if (group === undefined) groups.set(record.key, [entry]);
    else group.push(entry);
  }
  return groups;
}

async function writeErrorBodies(outDir: string): Promise<void> {
  await mkdir(join(outDir, 'errors'), { recursive: true });
  for (const [name, body] of Object.entries(NOT_FOUND_BODIES)) {
    await writeFile(join(outDir, 'errors', `${name}-404.json`), JSON.stringify(body));
  }
}

export async function buildFromShards(
  shardDir: string,
  outDir: string,
  metadata: AudioMetadataIndex,
  onProgress: (done: number, total: number, stats: BuildStats) => void = () => undefined,
): Promise<BuildStats> {
  const stats: BuildStats = {
    keys: 0,
    entries: 0,
    keysWithoutDefinitions: 0,
    keysWithUnsafeFileNames: 0,
    audioClips: 0,
    audioClipsWithLicense: 0,
    staleFilesRemoved: 0,
    routes: { v2: emptyRouteStats(), v3: emptyRouteStats(), translations: emptyRouteStats() },
  };

  const routeNames = Object.keys(ROUTES) as RouteName[];
  const written: Record<RouteName, Set<string>> = { v2: new Set(), v3: new Set(), translations: new Set() };
  for (const route of routeNames) await mkdir(join(outDir, ROUTES[route]), { recursive: true });
  await writeErrorBodies(outDir);

  const shardFiles = (await readdir(shardDir)).filter((name) => name.endsWith('.jsonl')).sort();
  let done = 0;

  for (const shardFile of shardFiles) {
    const groups = await readShard(join(shardDir, shardFile));
    let pending: Array<Promise<void>> = [];

    for (const [key, entries] of groups) {
      stats.keys++;
      stats.entries += entries.length;
      const fileName = fileNameForKey(key);
      if (fileName === null) {
        stats.keysWithUnsafeFileNames++;
        continue;
      }
      const built = buildKey(key, entries, metadata);
      if (built === null) {
        stats.keysWithoutDefinitions++;
        continue;
      }
      stats.audioClips += built.audioClips;
      stats.audioClipsWithLicense += built.audioClipsWithLicense;

      for (const route of routeNames) {
        const body = built.files[route];
        if (body === undefined) continue;
        track(stats.routes[route], key, Buffer.byteLength(body));
        written[route].add(fileName);
        pending.push(writeFile(join(outDir, ROUTES[route], fileName), body));
      }
      if (pending.length >= WRITE_BATCH_SIZE) {
        await Promise.all(pending);
        pending = [];
      }
    }

    await Promise.all(pending);
    done++;
    onProgress(done, shardFiles.length, stats);
  }

  for (const route of routeNames) {
    stats.staleFilesRemoved += await removeStaleFiles(join(outDir, ROUTES[route]), written[route]);
  }
  return stats;
}

async function removeStaleFiles(directory: string, keep: ReadonlySet<string>): Promise<number> {
  const stale = (await readdir(directory)).filter((name) => !keep.has(name));
  for (let index = 0; index < stale.length; index += WRITE_BATCH_SIZE) {
    await Promise.all(stale.slice(index, index + WRITE_BATCH_SIZE).map((name) => unlink(join(directory, name))));
  }
  return stale.length;
}
