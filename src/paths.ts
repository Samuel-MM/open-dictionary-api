import { join, resolve } from 'node:path';

export const ROOT_DIR = resolve(import.meta.dirname, '..');
export const DATA_DIR = join(ROOT_DIR, 'data');
export const OUT_DIR = join(ROOT_DIR, 'out');

export const DUMP_URL = 'https://kaikki.org/dictionary/English/kaikki.org-dictionary-English.jsonl';
export const DUMP_FILE = join(DATA_DIR, 'kaikki-en.jsonl');
export const SHARD_DIR = join(DATA_DIR, 'shards');
export const AUDIO_FILES_LIST = join(DATA_DIR, 'audio-files.txt');
export const AUDIO_METADATA_FILE = join(DATA_DIR, 'audio-metadata.json');
export const STATS_FILE = join(DATA_DIR, 'stats.json');
export const COMPAT_CACHE_DIR = join(DATA_DIR, 'compat-cache');
export const COMPAT_REPORT_FILE = join(DATA_DIR, 'compat-report.json');
export const COMPAT_WORDS_FILE = join(ROOT_DIR, 'compat', 'words.txt');

export const SHARD_COUNT = 256;

export const ROUTES = {
  v2: 'api/v2/entries/en',
  v3: 'api/v3/entries/en',
  translations: 'api/v3/translations/en',
} as const;

export type RouteName = keyof typeof ROUTES;
