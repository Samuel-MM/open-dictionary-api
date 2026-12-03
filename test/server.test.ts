import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { Server } from 'node:http';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { NOT_FOUND_BODIES } from '../src/errors.ts';
import { resolveRoute } from '../src/routes.ts';
import { createDictionaryServer } from '../src/server.ts';

describe('resolveRoute', () => {
  it('normalizes the requested word to the stored key', () => {
    expect(resolveRoute('/api/v2/entries/en/Hello')).toEqual({ kind: 'word', route: 'v2', objectPath: 'api/v2/entries/en/hello' });
    expect(resolveRoute('/api/v3/entries/en/Ice%20Cream')).toEqual({ kind: 'word', route: 'v3', objectPath: 'api/v3/entries/en/ice%20cream' });
    expect(resolveRoute('/api/v3/translations/en/caf%C3%A9')).toEqual({
      kind: 'word',
      route: 'translations',
      objectPath: 'api/v3/translations/en/caf%C3%A9',
    });
  });

  it('treats broken or missing words as not found and other paths as unknown', () => {
    expect(resolveRoute('/api/v2/entries/en/%E0%A4%A')).toEqual({ kind: 'not-found', route: 'v2' });
    expect(resolveRoute('/api/v2/entries/en/')).toEqual({ kind: 'not-found', route: 'v2' });
    expect(resolveRoute('/api/v2/entries/fr/bonjour')).toEqual({ kind: 'unknown' });
  });
});

describe('local dictionary server', () => {
  let outDir: string;
  let server: Server;
  let baseUrl: string;

  beforeAll(async () => {
    outDir = await mkdtemp(join(tmpdir(), 'dictionary-server-'));
    await mkdir(join(outDir, 'api/v2/entries/en'), { recursive: true });
    await writeFile(join(outDir, 'api/v2/entries/en/hello'), '[{"word":"hello"}]');
    server = createDictionaryServer(outDir);
    await new Promise<void>((resolve) => server.listen(0, resolve));
    baseUrl = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  });

  afterAll(async () => {
    await new Promise((resolve) => server.close(resolve));
    await rm(outDir, { recursive: true, force: true });
  });

  it('serves a stored word with CORS enabled', async () => {
    const response = await fetch(`${baseUrl}/api/v2/entries/en/HELLO`);
    expect(response.status).toBe(200);
    expect(response.headers.get('access-control-allow-origin')).toBe('*');
    expect(await response.json()).toEqual([{ word: 'hello' }]);
  });

  it('answers unknown words with the same 404 body as dictionaryapi.dev', async () => {
    const response = await fetch(`${baseUrl}/api/v2/entries/en/qwzxqwzx`);
    expect(response.status).toBe(404);
    expect(await response.json()).toEqual(NOT_FOUND_BODIES.v2);
  });
});
