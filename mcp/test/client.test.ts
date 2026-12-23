import { describe, expect, it, vi } from 'vitest';
import { createClient, normalizeWord } from '../src/client.ts';
import { VERSION } from '../src/version.ts';

function fakeFetch(response: Response | Error) {
  return vi.fn<typeof fetch>(() => (response instanceof Error ? Promise.reject(response) : Promise.resolve(response)));
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
}

describe('normalizeWord', () => {
  it('turns typographic apostrophes into straight ones', () => {
    expect(normalizeWord('don\u2019t')).toBe("don't");
    expect(normalizeWord('\u2018tis')).toBe("'tis");
  });

  it('trims and collapses spaces', () => {
    expect(normalizeWord('  ice   cream ')).toBe('ice cream');
  });
});

describe('createClient', () => {
  it('requests the v3 entry with the encoded word and a user agent', async () => {
    const fetch = fakeFetch(jsonResponse({ word: 'ice cream' }));
    const client = createClient({ fetch });

    const result = await client.entry(' ice  cream ');

    expect(result).toEqual({ kind: 'found', data: { word: 'ice cream' } });
    const [url, init] = fetch.mock.calls[0] ?? [];
    expect(url).toBe('https://api.opendictionary.dev/api/v3/entries/en/ice%20cream');
    expect(new Headers(init?.headers).get('User-Agent')).toBe(`open-dictionary-mcp/${VERSION}`);
  });

  it('requests translations under a custom base url without a trailing slash', async () => {
    const fetch = fakeFetch(jsonResponse({ word: 'hello' }));
    const client = createClient({ fetch, baseUrl: 'http://localhost:8080/' });

    await client.translations("don't");

    expect(fetch.mock.calls[0]?.[0]).toBe("http://localhost:8080/api/v3/translations/en/don't");
  });

  it.each([
    [404, 'notFound'],
    [429, 'rateLimited'],
    [500, 'unavailable'],
    [503, 'unavailable'],
  ])('maps status %i to %s', async (status, kind) => {
    const client = createClient({ fetch: fakeFetch(new Response('<html></html>', { status })) });

    expect(await client.entry('hello')).toEqual({ kind });
  });

  it('reports an unreachable dictionary when the request fails', async () => {
    const client = createClient({ fetch: fakeFetch(new TypeError('fetch failed')) });

    expect(await client.entry('hello')).toEqual({ kind: 'unreachable' });
  });

  it('reports an unavailable dictionary when the body is not json', async () => {
    const client = createClient({ fetch: fakeFetch(new Response('<html></html>', { status: 200 })) });

    expect(await client.entry('hello')).toEqual({ kind: 'unavailable' });
  });
});
