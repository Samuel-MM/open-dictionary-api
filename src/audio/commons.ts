import { readFile, rename, writeFile } from 'node:fs/promises';
import { normalizeCommonsFileName } from '../licenses.ts';
import type { AudioMetadata } from '../licenses.ts';

const COMMONS_API = 'https://commons.wikimedia.org/w/api.php';
export const COMMONS_BATCH_SIZE = 50;
const MAX_ATTEMPTS = 6;

interface ExtMetadataValue {
  value?: unknown;
}

interface CommonsPage {
  title?: string;
  missing?: boolean;
  imageinfo?: Array<{ extmetadata?: Record<string, ExtMetadataValue | undefined> }>;
}

interface CommonsResponse {
  query?: { pages?: CommonsPage[] };
}

export function stripHtml(html: string): string {
  return html
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

function textValue(metadata: Record<string, ExtMetadataValue | undefined>, key: string): string | undefined {
  const value = metadata[key]?.value;
  if (typeof value !== 'string') return undefined;
  const text = stripHtml(value);
  return text === '' ? undefined : text;
}

export function parseCommonsResponse(response: CommonsResponse): Map<string, AudioMetadata> {
  const result = new Map<string, AudioMetadata>();
  for (const page of response.query?.pages ?? []) {
    if (page.title === undefined) continue;
    const fileName = normalizeCommonsFileName(page.title);
    const extmetadata = page.imageinfo?.[0]?.extmetadata;
    if (page.missing === true || extmetadata === undefined) {
      result.set(fileName, {});
      continue;
    }
    const metadata: AudioMetadata = {};
    const licenseName = textValue(extmetadata, 'LicenseShortName');
    const licenseUrl = textValue(extmetadata, 'LicenseUrl');
    const author = textValue(extmetadata, 'Artist');
    if (licenseName !== undefined) metadata.license = licenseUrl === undefined ? { name: licenseName } : { name: licenseName, url: licenseUrl };
    if (author !== undefined) metadata.author = author;
    result.set(fileName, metadata);
  }
  return result;
}

export function commonsQueryUrl(fileNames: readonly string[]): string {
  const url = new URL(COMMONS_API);
  url.searchParams.set('action', 'query');
  url.searchParams.set('format', 'json');
  url.searchParams.set('formatversion', '2');
  url.searchParams.set('prop', 'imageinfo');
  url.searchParams.set('iiprop', 'extmetadata');
  url.searchParams.set('iiextmetadatafilter', 'LicenseShortName|LicenseUrl|Artist');
  url.searchParams.set('maxlag', '5');
  url.searchParams.set('titles', fileNames.map((name) => `File:${name}`).join('|'));
  return url.toString();
}

export async function fetchCommonsBatch(fileNames: readonly string[], userAgent: string): Promise<Map<string, AudioMetadata>> {
  let lastFailure = '';
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    let retryAfter = 0;
    try {
      const response = await fetch(commonsQueryUrl(fileNames), {
        headers: { 'user-agent': userAgent, 'api-user-agent': userAgent },
        signal: AbortSignal.timeout(30_000),
      });
      retryAfter = Number(response.headers.get('retry-after') ?? '0');
      const body = response.ok ? ((await response.json()) as CommonsResponse & { error?: { code?: string } }) : undefined;
      if (body !== undefined && body.error?.code !== 'maxlag') return parseCommonsResponse(body);
      lastFailure = body === undefined ? `HTTP ${response.status}` : 'server lag';
    } catch (error) {
      lastFailure = (error as Error).message;
    }
    await new Promise((resolve) => setTimeout(resolve, Math.max(retryAfter, attempt * 5) * 1000));
  }
  throw new Error(`Commons API failed after ${MAX_ATTEMPTS} attempts: ${lastFailure}`);
}

export async function loadAudioMetadata(path: string): Promise<Map<string, AudioMetadata>> {
  try {
    const content = await readFile(path, 'utf8');
    return new Map(Object.entries(JSON.parse(content) as Record<string, AudioMetadata>));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return new Map();
    throw error;
  }
}

export async function saveAudioMetadata(path: string, metadata: ReadonlyMap<string, AudioMetadata>): Promise<void> {
  const partial = `${path}.partial`;
  await writeFile(partial, JSON.stringify(Object.fromEntries(metadata)));
  await rename(partial, path);
}
