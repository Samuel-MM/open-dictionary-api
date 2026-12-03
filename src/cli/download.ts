import { createWriteStream } from 'node:fs';
import { mkdir, rename } from 'node:fs/promises';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import type { ReadableStream } from 'node:stream/web';
import { DATA_DIR, DUMP_FILE, DUMP_URL } from '../paths.ts';

await mkdir(DATA_DIR, { recursive: true });
const response = await fetch(DUMP_URL);
if (!response.ok || response.body === null) throw new Error(`Download failed with HTTP ${response.status}`);

const total = Number(response.headers.get('content-length') ?? '0');
let received = 0;
let lastReport = 0;
const source = Readable.fromWeb(response.body as ReadableStream<Uint8Array>);
source.on('data', (chunk: Buffer) => {
  received += chunk.length;
  if (received - lastReport >= 256 * 1024 * 1024) {
    lastReport = received;
    console.log(`downloaded ${(received / 1e9).toFixed(2)} GB of ${(total / 1e9).toFixed(2)} GB`);
  }
});

const partial = `${DUMP_FILE}.partial`;
await pipeline(source, createWriteStream(partial));
await rename(partial, DUMP_FILE);
console.log(`saved ${DUMP_FILE} (${(received / 1e9).toFixed(2)} GB)`);
