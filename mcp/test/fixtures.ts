import { readFileSync } from 'node:fs';
import type { EntryResponse, TranslationsResponse } from '../src/types.ts';

function load(name: string): unknown {
  return JSON.parse(readFileSync(new URL(`./fixtures/${name}.json`, import.meta.url), 'utf8'));
}

export const hello = load('hello') as EntryResponse;
export const set = load('set') as EntryResponse;
export const helloTranslations = load('hello.translations') as TranslationsResponse;
