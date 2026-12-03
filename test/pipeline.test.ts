import { mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { buildFromShards } from '../src/pipeline/build.ts';
import { shardDump } from '../src/pipeline/shard.ts';
import type { V2Entry } from '../src/v2/types.ts';
import type { V3Response, V3TranslationsResponse } from '../src/v3/types.ts';

const line = (value: object): string => JSON.stringify(value);

describe('shard and build pipeline', () => {
  let workDir: string;

  beforeEach(async () => {
    workDir = await mkdtemp(join(tmpdir(), 'dictionary-pipeline-'));
  });

  afterEach(async () => {
    await rm(workDir, { recursive: true, force: true });
  });

  it('merges words that only differ by case and writes every route', async () => {
    const dump = join(workDir, 'dump.jsonl');
    await writeFile(
      dump,
      [
        line({ word: 'Bank', pos: 'name', lang_code: 'en', senses: [{ glosses: ['A surname.'] }] }),
        line({ word: 'apple', pos: 'noun', lang_code: 'en', senses: [{ glosses: ['A fruit.'] }] }),
        'not json',
        line({
          word: 'bank',
          pos: 'noun',
          lang_code: 'en',
          senses: [{ glosses: ['An institution.'] }],
          sounds: [{ audio: 'En-us-bank.ogg', mp3_url: 'https://upload.wikimedia.org/x.mp3' }],
          translations: [{ lang: 'Portuguese', lang_code: 'pt', word: 'banco', sense: 'institution' }],
        }),
        line({ word: 'ice cream', pos: 'noun', lang_code: 'en', senses: [{ glosses: ['A frozen dessert.'] }] }),
        line({ word: 'nothing', pos: 'noun', lang_code: 'en', senses: [] }),
      ].join('\n'),
    );

    const shardDir = join(workDir, 'shards');
    const outDir = join(workDir, 'out');
    const sharded = await shardDump(dump, shardDir, 4);
    expect(sharded).toMatchObject({ lines: 6, entries: 5, skipped: 1 });
    expect([...sharded.audioFiles]).toEqual(['En-us-bank.ogg']);

    const stats = await buildFromShards(shardDir, outDir, new Map());
    expect(stats).toMatchObject({ keys: 4, entries: 5, keysWithoutDefinitions: 1, audioClips: 1 });
    expect(stats.routes.v2.files).toBe(3);
    expect(stats.routes.translations.files).toBe(1);

    const v2 = JSON.parse(await readFile(join(outDir, 'api/v2/entries/en/bank'), 'utf8')) as V2Entry[];
    expect(v2.map((item) => item.word)).toEqual(['bank', 'Bank']);

    const v3 = JSON.parse(await readFile(join(outDir, 'api/v3/entries/en/ice%20cream'), 'utf8')) as V3Response;
    expect(v3.word).toBe('ice cream');

    const translations = JSON.parse(await readFile(join(outDir, 'api/v3/translations/en/bank'), 'utf8')) as V3TranslationsResponse;
    expect(translations.translations[0]?.translation).toBe('banco');

    expect(await readdir(join(outDir, 'errors'))).toEqual(['translations-404.json', 'v2-404.json', 'v3-404.json']);
  });

  it('overwrites a previous build in place and removes words that no longer exist', async () => {
    const dump = join(workDir, 'dump.jsonl');
    const shardDir = join(workDir, 'shards');
    const outDir = join(workDir, 'out');
    const word = (name: string, gloss: string): string => line({ word: name, pos: 'noun', lang_code: 'en', senses: [{ glosses: [gloss] }] });

    await writeFile(dump, [word('apple', 'Old gloss.'), word('pear', 'A fruit.')].join('\n'));
    await shardDump(dump, shardDir, 4);
    await buildFromShards(shardDir, outDir, new Map());

    await writeFile(dump, word('apple', 'New gloss.'));
    await shardDump(dump, shardDir, 4);
    const stats = await buildFromShards(shardDir, outDir, new Map());

    expect(stats.staleFilesRemoved).toBe(2);
    expect(await readdir(join(outDir, 'api/v2/entries/en'))).toEqual(['apple']);
    const apple = JSON.parse(await readFile(join(outDir, 'api/v2/entries/en/apple'), 'utf8')) as V2Entry[];
    expect(apple[0]?.meanings[0]?.definitions[0]?.definition).toBe('New gloss.');
  });
});
