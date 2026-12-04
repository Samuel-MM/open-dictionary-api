export const API_ORIGIN = 'https://api.opendictionary.dev';

export const ROUTES = {
  v2: '/api/v2/entries/en/',
  v3: '/api/v3/entries/en/',
  translations: '/api/v3/translations/en/',
} as const;

export type RouteId = keyof typeof ROUTES;

export const ROUTE_IDS = Object.keys(ROUTES) as RouteId[];

export const EXAMPLE_WORDS = ['hello', 'bank', 'run', 'ice cream', "don't", 'serendipity', 'set'] as const;

export function buildRequestUrl(route: RouteId, word: string): string {
  return `${API_ORIGIN}${ROUTES[route]}${encodeURIComponent(word.trim())}`;
}

export function buildCurl(url: string): string {
  return `curl "${url}"`;
}

export function previewLines(text: string, maxLines: number): { text: string; hiddenLines: number } {
  const lines = text.split('\n');
  if (lines.length <= maxLines) return { text, hiddenLines: 0 };
  return { text: lines.slice(0, maxLines).join('\n'), hiddenLines: lines.length - maxLines };
}

export type LookupResult =
  | { kind: 'ok'; status: number; ms: number; body: string }
  | { kind: 'not-found' | 'rate-limited' | 'failed'; status: number; ms: number }
  | { kind: 'network-error' };

export interface LookupDeps {
  fetch: typeof fetch;
  now: () => number;
}

function prettyJson(text: string): string | null {
  try {
    return JSON.stringify(JSON.parse(text), null, 2);
  } catch {
    return null;
  }
}

export async function lookup(url: string, deps: LookupDeps): Promise<LookupResult> {
  const start = deps.now();
  const elapsed = () => Math.round(deps.now() - start);
  let response: Response;
  try {
    response = await deps.fetch(url);
  } catch {
    return { kind: 'network-error' };
  }
  const { status } = response;
  if (status === 404) return { kind: 'not-found', status, ms: elapsed() };
  if (status === 429) return { kind: 'rate-limited', status, ms: elapsed() };
  if (!response.ok) return { kind: 'failed', status, ms: elapsed() };
  let text: string;
  try {
    text = await response.text();
  } catch {
    return { kind: 'network-error' };
  }
  const ms = elapsed();
  const body = prettyJson(text);
  return body === null ? { kind: 'failed', status, ms } : { kind: 'ok', status, ms, body };
}
