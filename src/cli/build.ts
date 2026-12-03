import { writeFile } from 'node:fs/promises';
import { loadAudioMetadata } from '../audio/commons.ts';
import { AUDIO_METADATA_FILE, OUT_DIR, SHARD_DIR, STATS_FILE } from '../paths.ts';
import { buildFromShards } from '../pipeline/build.ts';

const startedAt = Date.now();
const metadata = await loadAudioMetadata(AUDIO_METADATA_FILE);
console.log(`audio metadata entries: ${metadata.size}`);

const stats = await buildFromShards(SHARD_DIR, OUT_DIR, metadata, (done, total, current) => {
  if (done % 16 === 0 || done === total) console.log(`shard ${done}/${total}, ${current.keys.toLocaleString('en')} keys`);
});

const report = { ...stats, seconds: Math.round((Date.now() - startedAt) / 1000) };
await writeFile(STATS_FILE, JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
