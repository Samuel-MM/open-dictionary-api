import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { compareWord, summarizeComparisons } from '../compat/compare.ts';
import type { WordComparison } from '../compat/compare.ts';
import { fileNameForKey, normalizeWord } from '../keys.ts';
import { COMPAT_CACHE_DIR, COMPAT_REPORT_FILE, COMPAT_WORDS_FILE, OUT_DIR, ROUTES } from '../paths.ts';
import type { V2Entry } from '../v2/types.ts';

const LIVE_API = 'https://api.dictionaryapi.dev/api/v2/entries/en/';
const DELAY_MS = 500;
const MAX_RETRIES = 4;

async function fetchLive(word: string): Promise<Response> {
  await new Promise((resolve) => setTimeout(resolve, DELAY_MS));
  return fetch(`${LIVE_API}${encodeURIComponent(word)}`, { signal: AbortSignal.timeout(20_000) });
}

async function readJson(path: string): Promise<V2Entry[] | null> {
  try {
    return JSON.parse(await readFile(path, 'utf8')) as V2Entry[];
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return null;
    throw error;
  }
}

async function fetchTheirs(word: string, fileName: string): Promise<V2Entry[] | null> {
  const cachePath = join(COMPAT_CACHE_DIR, `${fileName}.json`);
  try {
    const cached = JSON.parse(await readFile(cachePath, 'utf8')) as { found: boolean; body: V2Entry[] | null };
    return cached.body;
  } catch {
    let response = await fetchLive(word);
    for (let attempt = 1; response.status === 429 && attempt <= MAX_RETRIES; attempt++) {
      const retryAfter = Number(response.headers.get('retry-after') ?? '0');
      await new Promise((resolve) => setTimeout(resolve, Math.max(retryAfter, attempt * 15) * 1000));
      response = await fetchLive(word);
    }
    if (response.status !== 200 && response.status !== 404) throw new Error(`live API returned HTTP ${response.status} for ${word}`);
    const body = response.status === 200 ? ((await response.json()) as V2Entry[]) : null;
    await writeFile(cachePath, JSON.stringify({ found: body !== null, body }));
    return body;
  }
}

await mkdir(COMPAT_CACHE_DIR, { recursive: true });
const words = (await readFile(COMPAT_WORDS_FILE, 'utf8'))
  .split('\n')
  .map((line) => line.trim())
  .filter((line) => line !== '' && !line.startsWith('#'));

const comparisons: WordComparison[] = [];
for (const word of words) {
  const fileName = fileNameForKey(normalizeWord(word));
  if (fileName === null) continue;
  const ours = await readJson(join(OUT_DIR, ROUTES.v2, fileName));
  let theirs: V2Entry[] | null;
  try {
    theirs = await fetchTheirs(word, fileName);
  } catch (error) {
    console.warn(`skipping ${word}: ${(error as Error).message}`);
    continue;
  }
  comparisons.push(compareWord(word, ours, theirs));
}

const summary = summarizeComparisons(comparisons);
const worst = comparisons
  .filter((item) => item.status !== 'both' || (item.definitionRecall ?? 1) < 0.5 || item.missingPartsOfSpeech.length > 0)
  .map((item) => ({
    word: item.word,
    status: item.status,
    definitionRecall: item.definitionRecall,
    missingPartsOfSpeech: item.missingPartsOfSpeech,
  }));

await writeFile(COMPAT_REPORT_FILE, JSON.stringify({ summary, attention: worst, comparisons }, null, 2));
console.log(JSON.stringify({ summary, attention: worst.slice(0, 40) }, null, 2));
