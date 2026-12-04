import { describe, expect, it } from 'vitest';
import { buildCurl, buildRequestUrl, lookup, previewLines } from './playground';

describe('previewLines', () => {
  it('returns the whole text when it fits', () => {
    expect(previewLines('a\nb', 5)).toEqual({ text: 'a\nb', hiddenLines: 0 });
  });

  it('keeps the first lines and counts the hidden ones when it is too long', () => {
    expect(previewLines('1\n2\n3\n4\n5', 2)).toEqual({ text: '1\n2', hiddenLines: 3 });
  });
});

function clock(...times: number[]): () => number {
  let index = 0;
  return () => times[Math.min(index++, times.length - 1)] ?? 0;
}

function respond(status: number, body: string): typeof fetch {
  return () => Promise.resolve(new Response(body, { status }));
}

describe('lookup', () => {
  it('returns the pretty printed json, status and elapsed time on success', async () => {
    const result = await lookup('https://example.test/hello', {
      fetch: respond(200, '{"word":"hello","entries":[]}'),
      now: clock(100, 142.6),
    });

    expect(result).toEqual({
      kind: 'ok',
      status: 200,
      ms: 43,
      body: '{\n  "word": "hello",\n  "entries": []\n}',
    });
  });

  it('reports a missing word on 404 without reading the html body', async () => {
    const result = await lookup('https://example.test/notaword', {
      fetch: respond(404, '<!doctype html><title>Not found</title>'),
      now: clock(0, 12),
    });

    expect(result).toEqual({ kind: 'not-found', status: 404, ms: 12 });
  });

  it('reports a network error when the request cannot be made', async () => {
    const result = await lookup('https://example.test/hello', {
      fetch: () => Promise.reject(new TypeError('Failed to fetch')),
      now: clock(0),
    });

    expect(result).toEqual({ kind: 'network-error' });
  });

  it('reports the rate limit on 429', async () => {
    const result = await lookup('https://example.test/hello', {
      fetch: respond(429, 'Too Many Requests'),
      now: clock(0, 5),
    });

    expect(result).toEqual({ kind: 'rate-limited', status: 429, ms: 5 });
  });

  it('reports a generic failure for other error statuses and for bodies that are not json', async () => {
    const serverError = await lookup('https://example.test/hello', {
      fetch: respond(503, 'Service Unavailable'),
      now: clock(0, 7),
    });
    const notJson = await lookup('https://example.test/hello', {
      fetch: respond(200, '<html></html>'),
      now: clock(0, 9),
    });

    expect(serverError).toEqual({ kind: 'failed', status: 503, ms: 7 });
    expect(notJson).toEqual({ kind: 'failed', status: 200, ms: 9 });
  });
});

describe('buildCurl', () => {
  it('quotes the url so apostrophes and encoded spaces survive the shell', () => {
    expect(buildCurl("https://api.opendictionary.dev/api/v3/entries/en/don't")).toBe(
      'curl "https://api.opendictionary.dev/api/v3/entries/en/don\'t"',
    );
  });
});

describe('buildRequestUrl', () => {
  it('builds the v2 entries url for a word', () => {
    expect(buildRequestUrl('v2', 'hello')).toBe('https://api.opendictionary.dev/api/v2/entries/en/hello');
  });

  it('encodes spaces and reserved characters and trims the word', () => {
    expect(buildRequestUrl('v3', '  ice cream ')).toBe('https://api.opendictionary.dev/api/v3/entries/en/ice%20cream');
    expect(buildRequestUrl('translations', 'a/b?c#d')).toBe(
      'https://api.opendictionary.dev/api/v3/translations/en/a%2Fb%3Fc%23d',
    );
  });

  it('keeps the straight apostrophe readable', () => {
    expect(buildRequestUrl('v3', "don't")).toBe("https://api.opendictionary.dev/api/v3/entries/en/don't");
  });
});
