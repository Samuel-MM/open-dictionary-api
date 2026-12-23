import type { EntryResponse, TranslationsResponse } from './types.ts';
import { VERSION } from './version.ts';

export const DEFAULT_API_URL = 'https://api.opendictionary.dev';

export type Lookup<T> =
  | { kind: 'found'; data: T }
  | { kind: 'notFound' }
  | { kind: 'rateLimited' }
  | { kind: 'unavailable' }
  | { kind: 'unreachable' };

export interface DictionaryClient {
  entry(word: string): Promise<Lookup<EntryResponse>>;
  translations(word: string): Promise<Lookup<TranslationsResponse>>;
}

export interface ClientOptions {
  baseUrl?: string;
  fetch?: typeof fetch;
  timeoutMs?: number;
}

export function normalizeWord(word: string): string {
  return word
    .replace(/[\u2018\u2019\u02BC]/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

export function createClient(options: ClientOptions = {}): DictionaryClient {
  const baseUrl = (options.baseUrl ?? DEFAULT_API_URL).replace(/\/+$/, '');
  const doFetch = options.fetch ?? fetch;
  const timeoutMs = options.timeoutMs ?? 10_000;

  async function get<T>(path: string, word: string): Promise<Lookup<T>> {
    const url = `${baseUrl}${path}${encodeURIComponent(normalizeWord(word))}`;
    let response: Response;
    try {
      response = await doFetch(url, {
        headers: { Accept: 'application/json', 'User-Agent': `open-dictionary-mcp/${VERSION}` },
        signal: AbortSignal.timeout(timeoutMs),
      });
    } catch {
      return { kind: 'unreachable' };
    }
    if (response.status === 404) return { kind: 'notFound' };
    if (response.status === 429) return { kind: 'rateLimited' };
    if (!response.ok) return { kind: 'unavailable' };
    try {
      return { kind: 'found', data: (await response.json()) as T };
    } catch {
      return { kind: 'unavailable' };
    }
  }

  return {
    entry: (word) => get<EntryResponse>('/api/v3/entries/en/', word),
    translations: (word) => get<TranslationsResponse>('/api/v3/translations/en/', word),
  };
}
