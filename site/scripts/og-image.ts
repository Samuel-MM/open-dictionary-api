import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { inflateSync } from 'node:zlib';

const root = fileURLToPath(new URL('..', import.meta.url));
const publicDir = join(root, 'public');
const fontFiles = [
  '@fontsource/newsreader/files/newsreader-latin-500-normal.woff',
  '@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-400-normal.woff',
  '@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-400-normal.woff',
  '@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-ext-400-normal.woff',
].map((file) => join(root, 'node_modules', file));

function woffToSfnt(woff: Buffer): Buffer {
  const numTables = woff.readUInt16BE(12);
  const tables = Array.from({ length: numTables }, (_, index) => {
    const entry = 44 + index * 20;
    const offset = woff.readUInt32BE(entry + 4);
    const compLength = woff.readUInt32BE(entry + 8);
    const origLength = woff.readUInt32BE(entry + 12);
    const raw = woff.subarray(offset, offset + compLength);
    return {
      tag: woff.subarray(entry, entry + 4),
      checksum: woff.readUInt32BE(entry + 16),
      data: compLength < origLength ? inflateSync(raw) : raw,
    };
  });
  const entrySelector = Math.floor(Math.log2(numTables));
  const searchRange = 2 ** entrySelector * 16;
  const header = Buffer.alloc(12 + numTables * 16);
  header.writeUInt32BE(woff.readUInt32BE(4), 0);
  header.writeUInt16BE(numTables, 4);
  header.writeUInt16BE(searchRange, 6);
  header.writeUInt16BE(entrySelector, 8);
  header.writeUInt16BE(numTables * 16 - searchRange, 10);
  const chunks: Buffer[] = [header];
  let offset = header.length;
  tables.forEach((table, index) => {
    const record = 12 + index * 16;
    table.tag.copy(header, record);
    header.writeUInt32BE(table.checksum, record + 4);
    header.writeUInt32BE(offset, record + 8);
    header.writeUInt32BE(table.data.length, record + 12);
    const padded = Buffer.alloc(Math.ceil(table.data.length / 4) * 4);
    table.data.copy(padded);
    chunks.push(padded);
    offset += padded.length;
  });
  return Buffer.concat(chunks);
}

const cacheDir = mkdtempSync(join(tmpdir(), 'og-fonts-'));
fontFiles.forEach((file, index) => {
  writeFileSync(join(cacheDir, `font-${index}.ttf`), woffToSfnt(readFileSync(file)));
});
const fontsConf = join(cacheDir, 'fonts.conf');
writeFileSync(
  fontsConf,
  `<?xml version="1.0"?>
<!DOCTYPE fontconfig SYSTEM "fonts.dtd">
<fontconfig>
  <dir>${cacheDir}</dir>
  <include ignore_missing="yes">/etc/fonts/fonts.conf</include>
  <cachedir>${cacheDir}</cachedir>
</fontconfig>
`,
);
process.env.FONTCONFIG_FILE = fontsConf;

const { default: sharp } = await import('sharp');

const ink = '#15171c';
const paper = '#ffffff';
const accent = '#2b59c3';
const dot = '#6f93f0';
const muted = '#5d6270';
const line = '#e4e6ea';
const serif = 'Newsreader Medium';
const sans = 'IBM Plex Sans';
const mono = 'IBM Plex Mono';

const mark = `<rect width="32" height="32" rx="7" fill="${ink}"/>
  <path d="M9 23.5 13.6 8.5M18.4 23.5 23 8.5" stroke="${paper}" stroke-width="2.6" stroke-linecap="round"/>
  <circle cx="16" cy="16" r="2.1" fill="${dot}"/>`;

const og = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="${paper}"/>
  <g transform="translate(80 72) scale(1.5)">${mark}</g>
  <text x="140" y="106" font-family="${serif}" font-size="34" fill="${ink}">Open Dictionary</text>
  <text x="80" y="214" font-family="${mono}" font-size="24" fill="${muted}">/ˈoʊpən ˈdɪkʃəˌnɛri/  ·  noun, API</text>
  <text x="76" y="316" font-family="${serif}" font-size="84" letter-spacing="-1.5" fill="${ink}">The open, free dictionary</text>
  <text x="76" y="410" font-family="${serif}" font-size="84" letter-spacing="-1.5" fill="${ink}">API for English</text>
  <line x1="80" y1="470" x2="1120" y2="470" stroke="${line}" stroke-width="2"/>
  <text x="80" y="536" font-family="${mono}" font-size="26" fill="${ink}"><tspan fill="${accent}">GET</tspan> api.opendictionary.dev/api/v3/entries/en/hello</text>
  <text x="1120" y="582" text-anchor="end" font-family="${sans}" font-size="22" fill="${muted}">1.36M words  ·  no API key  ·  from Wiktionary</text>
</svg>`;

const icon = (size: number) => `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 32 32">
  ${mark}
</svg>`;

const touchIcon = (size: number) => `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 32 32">
  <rect width="32" height="32" fill="${ink}"/>
  <path d="M9 23.5 13.6 8.5M18.4 23.5 23 8.5" stroke="${paper}" stroke-width="2.6" stroke-linecap="round"/>
  <circle cx="16" cy="16" r="2.1" fill="${dot}"/>
</svg>`;

await sharp(Buffer.from(og)).png({ compressionLevel: 9 }).toFile(join(publicDir, 'og.png'));
await sharp(Buffer.from(icon(48))).png().toFile(join(publicDir, 'favicon-48.png'));
await sharp(Buffer.from(touchIcon(180))).png().toFile(join(publicDir, 'apple-touch-icon.png'));
await sharp(Buffer.from(touchIcon(512))).png().toFile(join(publicDir, 'logo-512.png'));
