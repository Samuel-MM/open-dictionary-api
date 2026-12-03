import { md5Hex } from './keys.ts';

export interface RemoteObject {
  key: string;
  etag: string;
}

export interface PublishObject {
  key: string;
  body: Buffer;
}

export interface ObjectStore {
  list(prefix: string): AsyncIterable<RemoteObject>;
  put(key: string, body: Buffer): Promise<void>;
  deleteMany(keys: readonly string[]): Promise<void>;
}

export interface SyncStats {
  remote: number;
  local: number;
  uploaded: number;
  unchanged: number;
  deleted: number;
}

export interface SyncOptions {
  concurrency: number;
  dryRun: boolean;
  onProgress?: (stats: SyncStats) => void;
}

const DELETE_BATCH_SIZE = 1000;
const PROGRESS_EVERY = 10_000;

export async function syncObjects(
  objects: AsyncIterable<PublishObject>,
  prefixes: readonly string[],
  store: ObjectStore,
  options: SyncOptions,
): Promise<SyncStats> {
  const remote = new Map<string, string>();
  for (const prefix of prefixes) {
    for await (const object of store.list(prefix)) remote.set(object.key, object.etag);
  }

  const stats: SyncStats = { remote: remote.size, local: 0, uploaded: 0, unchanged: 0, deleted: 0 };
  const seen = new Set<string>();
  const inFlight = new Set<Promise<void>>();

  for await (const object of objects) {
    stats.local++;
    seen.add(object.key);
    if (remote.get(object.key) === md5Hex(object.body)) {
      stats.unchanged++;
    } else {
      stats.uploaded++;
      if (!options.dryRun) {
        const upload: Promise<void> = store.put(object.key, object.body).finally(() => inFlight.delete(upload));
        inFlight.add(upload);
        if (inFlight.size >= options.concurrency) await Promise.race(inFlight);
      }
    }
    if (stats.local % PROGRESS_EVERY === 0) options.onProgress?.(stats);
  }
  await Promise.all(inFlight);

  const stale = [...remote.keys()].filter((key) => !seen.has(key));
  for (let offset = 0; offset < stale.length; offset += DELETE_BATCH_SIZE) {
    const batch = stale.slice(offset, offset + DELETE_BATCH_SIZE);
    if (!options.dryRun) await store.deleteMany(batch);
    stats.deleted += batch.length;
  }

  return stats;
}
