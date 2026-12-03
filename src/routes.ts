import { fileNameForKey, normalizeWord } from './keys.ts';
import { ROUTES } from './paths.ts';
import type { RouteName } from './paths.ts';

export type ResolvedRoute =
  | { kind: 'word'; route: RouteName; objectPath: string }
  | { kind: 'not-found'; route: RouteName }
  | { kind: 'unknown' };

const ROUTE_ENTRIES = Object.entries(ROUTES) as Array<[RouteName, string]>;

function decodeSegment(segment: string): string | null {
  try {
    return decodeURIComponent(segment.replace(/\+/g, ' '));
  } catch {
    return null;
  }
}

export function resolveRoute(pathname: string): ResolvedRoute {
  const path = pathname.replace(/^\/+/, '');
  for (const [route, prefix] of ROUTE_ENTRIES) {
    if (!path.startsWith(`${prefix}/`)) continue;
    const segment = path.slice(prefix.length + 1);
    if (segment === '' || segment.includes('/')) return { kind: 'not-found', route };
    const word = decodeSegment(segment);
    const fileName = word === null ? null : fileNameForKey(normalizeWord(word));
    if (fileName === null) return { kind: 'not-found', route };
    return { kind: 'word', route, objectPath: `${prefix}/${fileName}` };
  }
  return { kind: 'unknown' };
}
