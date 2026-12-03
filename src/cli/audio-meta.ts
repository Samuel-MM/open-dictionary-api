import { readFile } from 'node:fs/promises';
import { COMMONS_BATCH_SIZE, fetchCommonsBatch, loadAudioMetadata, saveAudioMetadata } from '../audio/commons.ts';
import { AUDIO_FILES_LIST, AUDIO_METADATA_FILE } from '../paths.ts';

const USER_AGENT = process.env.WIKIMEDIA_USER_AGENT ?? 'open-dictionary-api-builder/0.1 (non-commercial open dictionary data builder)';
const SAVE_EVERY_BATCHES = 20;

const files = (await readFile(AUDIO_FILES_LIST, 'utf8')).split('\n').filter((name) => name !== '');
const metadata = await loadAudioMetadata(AUDIO_METADATA_FILE);
const missing = files.filter((name) => !metadata.has(name));
console.log(`${files.length} audio files, ${metadata.size} already known, ${missing.length} to fetch`);
let failedBatches = 0;

for (let offset = 0, batch = 1; offset < missing.length; offset += COMMONS_BATCH_SIZE, batch++) {
  const names = missing.slice(offset, offset + COMMONS_BATCH_SIZE);
  try {
    const fetched = await fetchCommonsBatch(names, USER_AGENT);
    for (const name of names) metadata.set(name, fetched.get(name) ?? {});
  } catch (error) {
    failedBatches++;
    console.warn(`batch starting at ${names[0] ?? ''} skipped, run again to retry it: ${(error as Error).message}`);
  }
  if (batch % SAVE_EVERY_BATCHES === 0) {
    await saveAudioMetadata(AUDIO_METADATA_FILE, metadata);
    console.log(`fetched ${Math.min(offset + COMMONS_BATCH_SIZE, missing.length)} of ${missing.length}`);
  }
}

await saveAudioMetadata(AUDIO_METADATA_FILE, metadata);
const licensed = [...metadata.values()].filter((item) => item.license !== undefined).length;
console.log(`done: ${metadata.size} files, ${licensed} with license information, ${failedBatches} batches skipped`);
