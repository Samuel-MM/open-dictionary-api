import { loadAudioMetadata } from '../audio/commons.ts';
import { AUDIO_METADATA_FILE, SHARD_DIR } from '../paths.ts';
import { createR2Store, r2ConfigFromEnv } from '../publish/r2.ts';
import { PUBLISH_PREFIXES, objectsFromShards } from '../publish/source.ts';
import { syncObjects } from '../publish/sync.ts';

const bucket = process.env.R2_BUCKET ?? 'open-dictionary-api';
const dryRun = process.argv.includes('--dry-run');
const concurrency = Number(process.env.PUBLISH_CONCURRENCY ?? '256');

const store = createR2Store(await r2ConfigFromEnv(bucket), concurrency);
const metadata = await loadAudioMetadata(AUDIO_METADATA_FILE);
const startedAt = Date.now();
const elapsed = (): number => Math.max(1, Math.round((Date.now() - startedAt) / 1000));

const stats = await syncObjects(
  objectsFromShards(SHARD_DIR, metadata, (done, total) => {
    if (done % 8 === 0 || done === total) console.log(`shard ${done}/${total}`);
  }),
  PUBLISH_PREFIXES,
  store,
  {
    concurrency,
    dryRun,
    onProgress: (current) => {
      console.log(
        `objects ${current.local.toLocaleString('en')}: uploaded ${current.uploaded.toLocaleString('en')}, unchanged ${current.unchanged.toLocaleString('en')}, ${Math.round(current.uploaded / elapsed())} uploads/s`,
      );
    },
  },
);

console.log(JSON.stringify({ ...stats, dryRun, seconds: elapsed() }));
