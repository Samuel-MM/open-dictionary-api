import { readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { NOT_FOUND_BODIES } from '../errors.ts';
import { fileNameForKey } from '../keys.ts';
import type { AudioMetadataIndex } from '../licenses.ts';
import { ROUTES } from '../paths.ts';
import type { RouteName } from '../paths.ts';
import { buildKey, readShard } from '../pipeline/build.ts';
import type { PublishObject } from './sync.ts';

export const ERRORS_PREFIX = 'errors/';

export const PUBLISH_PREFIXES: readonly string[] = [ERRORS_PREFIX, ...Object.values(ROUTES).map((route) => `${route}/`)];

export async function* objectsFromShards(
  shardDir: string,
  metadata: AudioMetadataIndex,
  onShard: (done: number, total: number) => void = () => undefined,
): AsyncIterable<PublishObject> {
  for (const [name, body] of Object.entries(NOT_FOUND_BODIES)) {
    yield { key: `${ERRORS_PREFIX}${name}-404.json`, body: Buffer.from(JSON.stringify(body)) };
  }

  const routeNames = Object.keys(ROUTES) as RouteName[];
  const shardFiles = (await readdir(shardDir)).filter((name) => name.endsWith('.jsonl')).sort();
  let done = 0;

  for (const shardFile of shardFiles) {
    const groups = await readShard(join(shardDir, shardFile));
    for (const [key, entries] of groups) {
      if (fileNameForKey(key) === null) continue;
      const built = buildKey(key, entries, metadata);
      if (built === null) continue;
      for (const route of routeNames) {
        const body = built.files[route];
        if (body !== undefined) yield { key: `${ROUTES[route]}/${key}`, body: Buffer.from(body) };
      }
    }
    done++;
    onShard(done, shardFiles.length);
  }
}
