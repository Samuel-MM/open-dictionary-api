import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { DictionaryClient, Lookup } from '../src/client.ts';
import { createServer } from '../src/server.ts';
import { VERSION } from '../src/version.ts';
import { hello, helloTranslations } from './fixtures.ts';

const found = <T>(data: T): Lookup<T> => ({ kind: 'found', data });

const dictionary: DictionaryClient = {
  entry: (word) => Promise.resolve(word === 'hello' ? found(hello) : { kind: 'notFound' }),
  translations: (word) => Promise.resolve(word === 'hello' ? found(helloTranslations) : { kind: 'notFound' }),
};

async function connect(client: DictionaryClient = dictionary) {
  const [serverTransport, clientTransport] = InMemoryTransport.createLinkedPair();
  await createServer(client).connect(serverTransport);
  const mcp = new Client({ name: 'test', version: '1.0.0' });
  await mcp.connect(clientTransport);
  return mcp;
}

async function call(name: string, args: Record<string, unknown>, client?: DictionaryClient) {
  const mcp = await connect(client);
  const result = await mcp.callTool({ name, arguments: args });
  const content = result.content as { type: string; text: string }[];
  return { isError: result.isError === true, text: content[0]?.text ?? '' };
}

describe('server', () => {
  it('lists the three read only tools with instructions', async () => {
    const mcp = await connect();
    const { tools } = await mcp.listTools();

    expect(tools.map((tool) => tool.name)).toEqual(['define_word', 'get_pronunciation', 'translate_word']);
    expect(tools.every((tool) => tool.annotations?.readOnlyHint === true)).toBe(true);
    expect(mcp.getInstructions()).toContain('Wiktionary');
    expect(mcp.getServerVersion()?.version).toBe(VERSION);
  });

  it('defines a word as json', async () => {
    const { isError, text } = await call('define_word', { word: 'hello', max_senses: 2 });
    const result = JSON.parse(text) as { word: string; entries: unknown[] };

    expect(isError).toBe(false);
    expect(result.word).toBe('hello');
    expect(result.entries.length).toBeGreaterThan(0);
  });

  it('gives the pronunciation', async () => {
    const { isError, text } = await call('get_pronunciation', { word: 'hello' });

    expect(isError).toBe(false);
    expect(text).toContain('/həˈləʊ/');
  });

  it('translates a word into one language', async () => {
    const { isError, text } = await call('translate_word', { word: 'hello', language: 'Portuguese' });

    expect(isError).toBe(false);
    expect(text).toContain('olá');
  });

  it('explains an unknown word in plain language', async () => {
    const { isError, text } = await call('define_word', { word: 'notaword' });

    expect(isError).toBe(true);
    expect(text).toBe('"notaword" is not in the dictionary. Check the spelling and remember that only English words are covered.');
  });

  it('lists the parts of speech when the requested one does not exist', async () => {
    const { isError, text } = await call('define_word', { word: 'hello', part_of_speech: 'adverb' });

    expect(isError).toBe(true);
    expect(text).toBe('"hello" has no adverb meaning. It is listed as: interjection, noun, verb.');
  });

  it('explains a language with no translations', async () => {
    const { isError, text } = await call('translate_word', { word: 'hello', language: 'Klingonese' });

    expect(isError).toBe(true);
    expect(text).toContain('has no translations into Klingonese');
  });

  it.each([
    ['rateLimited', 'too many requests'],
    ['unavailable', 'did not answer as expected'],
    ['unreachable', 'Could not reach the dictionary'],
  ] as const)('explains a %s dictionary', async (kind, message) => {
    const failing: DictionaryClient = {
      entry: () => Promise.resolve({ kind }),
      translations: () => Promise.resolve({ kind }),
    };
    const { isError, text } = await call('get_pronunciation', { word: 'hello' }, failing);

    expect(isError).toBe(true);
    expect(text).toContain(message);
  });

  it('rejects an empty word', async () => {
    const { isError } = await call('define_word', { word: '   ' });

    expect(isError).toBe(true);
  });
});

describe('version', () => {
  it('matches package.json', () => {
    const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')) as { version: string };

    expect(VERSION).toBe(pkg.version);
  });
});
