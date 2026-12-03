import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { shardDump } from '../src/pipeline/shard.ts';
import { md5Hex, normalizeEtag, r2SecretFromApiToken, remoteKeyFor } from '../src/publish/keys.ts';
import { PUBLISH_PREFIXES, objectsFromShards } from '../src/publish/source.ts';
import { syncObjects } from '../src/publish/sync.ts';
import type { ObjectStore, PublishObject, RemoteObject } from '../src/publish/sync.ts';

class MemoryStore implements ObjectStore {
  readonly objects = new Map<string, Buffer>();
  puts = 0;

  async *list(prefix: string): AsyncIterable<RemoteObject> {
    await Promise.resolve();
    for (const [key, body] of this.objects) if (key.startsWith(prefix)) yield { key, etag: md5Hex(body) };
  }

  put(key: string, body: Buffer): Promise<void> {
    this.puts++;
    this.objects.set(key, body);
    return Promise.resolve();
  }

  deleteMany(keys: readonly string[]): Promise<void> {
    for (const key of keys) this.objects.delete(key);
    return Promise.resolve();
  }
}

async function* fromList(objects: readonly PublishObject[]): AsyncIterable<PublishObject> {
  for (const object of objects) {
    await Promise.resolve();
    yield object;
  }
}

describe('publish keys', () => {
  it('stores words under their real spelling because R2 decodes request paths', () => {
    expect(remoteKeyFor('api/v2/entries/en/ice%20cream')).toBe('api/v2/entries/en/ice cream');
    expect(remoteKeyFor('api/v2/entries/en/w%2Fo')).toBe('api/v2/entries/en/w/o');
    expect(remoteKeyFor('api/v2/entries/en/caf%C3%A9')).toBe('api/v2/entries/en/café');
  });

  it('normalizes ETags and derives the R2 secret from an API token', () => {
    expect(normalizeEtag('"ABC"')).toBe('abc');
    expect(r2SecretFromApiToken('token')).toMatch(/^[0-9a-f]{64}$/);
  });
});

describe('syncObjects', () => {
  const prefix = 'api/v2/entries/en/';

  it('uploads new objects, skips unchanged ones and deletes words that disappeared', async () => {
    const store = new MemoryStore();
    store.objects.set(`${prefix}hello`, Buffer.from('[1]'));
    store.objects.set(`${prefix}gone`, Buffer.from('[0]'));
    store.objects.set('other/keep', Buffer.from('{}'));

    const stats = await syncObjects(
      fromList([
        { key: `${prefix}hello`, body: Buffer.from('[1]') },
        { key: `${prefix}ice cream`, body: Buffer.from('[2]') },
      ]),
      [prefix],
      store,
      { concurrency: 2, dryRun: false },
    );

    expect(stats).toEqual({ remote: 2, local: 2, uploaded: 1, unchanged: 1, deleted: 1 });
    expect([...store.objects.keys()].sort()).toEqual(['api/v2/entries/en/hello', 'api/v2/entries/en/ice cream', 'other/keep']);
  });

  it('changes nothing in dry run mode', async () => {
    const store = new MemoryStore();
    store.objects.set(`${prefix}gone`, Buffer.from('[0]'));

    const stats = await syncObjects(fromList([{ key: `${prefix}hello`, body: Buffer.from('[1]') }]), [prefix], store, {
      concurrency: 2,
      dryRun: true,
    });

    expect(stats).toMatchObject({ uploaded: 1, deleted: 1 });
    expect(store.puts).toBe(0);
    expect([...store.objects.keys()]).toEqual([`${prefix}gone`]);
  });

  it('never has more uploads in flight than the concurrency limit', async () => {
    let active = 0;
    let peak = 0;
    const store: ObjectStore = {
      async *list(): AsyncIterable<RemoteObject> {},
      async put(): Promise<void> {
        active++;
        peak = Math.max(peak, active);
        await new Promise((resolve) => setTimeout(resolve, 5));
        active--;
      },
      deleteMany: () => Promise.resolve(),
    };
    const objects = Array.from({ length: 20 }, (_, index) => ({ key: `${prefix}${index}`, body: Buffer.from(String(index)) }));

    await syncObjects(fromList(objects), [prefix], store, { concurrency: 3, dryRun: false });

    expect(peak).toBe(3);
  });
});

describe('objectsFromShards', () => {
  let workDir: string;

  beforeEach(async () => {
    workDir = await mkdtemp(join(tmpdir(), 'dictionary-source-'));
  });

  afterEach(async () => {
    await rm(workDir, { recursive: true, force: true });
  });

  it('produces error bodies and every route of every word with decoded keys', async () => {
    const dump = join(workDir, 'dump.jsonl');
    await writeFile(
      dump,
      [
        JSON.stringify({ word: 'ice cream', pos: 'noun', lang_code: 'en', senses: [{ glosses: ['A dessert.'] }] }),
        JSON.stringify({
          word: 'bank',
          pos: 'noun',
          lang_code: 'en',
          senses: [{ glosses: ['An institution.'] }],
          translations: [{ lang: 'Portuguese', lang_code: 'pt', word: 'banco' }],
        }),
      ].join('\n'),
    );
    await shardDump(dump, join(workDir, 'shards'), 4);

    const keys: string[] = [];
    for await (const object of objectsFromShards(join(workDir, 'shards'), new Map())) keys.push(object.key);

    expect(keys.sort()).toEqual([
      'api/v2/entries/en/bank',
      'api/v2/entries/en/ice cream',
      'api/v3/entries/en/bank',
      'api/v3/entries/en/ice cream',
      'api/v3/translations/en/bank',
      'errors/translations-404.json',
      'errors/v2-404.json',
      'errors/v3-404.json',
    ]);
    expect(keys.every((key) => PUBLISH_PREFIXES.some((prefix) => key.startsWith(prefix)))).toBe(true);
  });
});
