import { writeFile } from 'node:fs/promises';
import { AUDIO_FILES_LIST, DUMP_FILE, SHARD_COUNT, SHARD_DIR } from '../paths.ts';
import { shardDump } from '../pipeline/shard.ts';

const startedAt = Date.now();
const result = await shardDump(DUMP_FILE, SHARD_DIR, SHARD_COUNT, (progress) => {
  console.log(`read ${progress.lines.toLocaleString('en')} lines, ${progress.entries.toLocaleString('en')} entries`);
});

await writeFile(AUDIO_FILES_LIST, `${[...result.audioFiles].sort().join('\n')}\n`);
console.log(
  JSON.stringify({
    lines: result.lines,
    entries: result.entries,
    skipped: result.skipped,
    audioFiles: result.audioFiles.size,
    seconds: Math.round((Date.now() - startedAt) / 1000),
  }),
);
