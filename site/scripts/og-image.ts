import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { inflateSync } from 'node:zlib';

const root = fileURLToPath(new URL('..', import.meta.url));
const publicDir = join(root, 'public');
const fontFiles = [
  '@fontsource/bowlby-one/files/bowlby-one-latin-400-normal.woff',
  '@fontsource/kalam/files/kalam-latin-400-normal.woff',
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

const ink = '#1e2a3a';
const paper = '#f7f6f2';
const accent = '#f2551f';
const peach = '#f8c9b4';
const muted = '#6b7280';
const line = '#d9d6cd';

function heading(text: string, x: number, y: number): string {
  const attrs = `x="${x}" font-family="Bowlby One" font-size="88"`;
  return `<text ${attrs} y="${y + 7}" dx="7" fill="${peach}">${text}</text><text ${attrs} y="${y}" fill="${ink}">${text}</text>`;
}

const og = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="${paper}"/>
  <g transform="translate(80 72)">
    <rect x="0" y="0" width="40" height="40" rx="9" fill="none" stroke="${ink}" stroke-width="3"/>
    <path d="M10 13h20M10 20h20M10 27h11" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>
    <rect x="26" y="24" width="8" height="8" fill="${accent}"/>
    <text x="58" y="29" font-family="DejaVu Sans, Liberation Sans, Arial, sans-serif" font-size="20" font-weight="700" letter-spacing="3" fill="${muted}">OPENDICTIONARY.DEV</text>
  </g>
  ${heading('A free English', 80, 245)}
  ${heading('dictionary API', 80, 345)}
  <line x1="80" y1="400" x2="1120" y2="400" stroke="${line}" stroke-width="3" stroke-dasharray="1 9" stroke-linecap="round"/>
  <rect x="80" y="438" width="660" height="88" rx="14" fill="#fbfaf7" stroke="${line}" stroke-width="2"/>
  <rect x="104" y="466" width="62" height="32" rx="6" fill="${ink}"/>
  <text x="135" y="489" text-anchor="middle" font-family="DejaVu Sans Mono, Liberation Mono, monospace" font-size="18" font-weight="700" fill="${paper}">GET</text>
  <text x="184" y="491" font-family="DejaVu Sans Mono, Liberation Mono, monospace" font-size="24" fill="${ink}">/api/v3/entries/en/hello</text>
  <text x="780" y="470" font-family="DejaVu Sans, Liberation Sans, Arial, sans-serif" font-size="24" fill="${ink}">1.36 million words</text>
  <text x="780" y="504" font-family="DejaVu Sans, Liberation Sans, Arial, sans-serif" font-size="24" fill="${ink}">Audio and translations</text>
  <text x="780" y="538" font-family="DejaVu Sans, Liberation Sans, Arial, sans-serif" font-size="24" fill="${ink}">From Wiktionary</text>
  <rect x="762" y="459" width="8" height="8" fill="${accent}"/>
  <rect x="762" y="493" width="8" height="8" fill="${accent}"/>
  <rect x="762" y="527" width="8" height="8" fill="${accent}"/>
  <text x="1110" y="118" text-anchor="end" font-family="Kalam" font-size="34" fill="#b9400f">no key, no sign up</text>
  <path d="M1070 138C1110 300 920 390 726 430" fill="none" stroke="${accent}" stroke-width="2.5" stroke-linecap="round"/>
  <path d="M738 416l-12 14 16 5" fill="none" stroke="${accent}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;

const icon = (size: number) => `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 32 32">
  <rect width="32" height="32" fill="${paper}"/>
  <rect x="2" y="2" width="28" height="28" rx="7" fill="${paper}" stroke="${ink}" stroke-width="2.4"/>
  <path d="M9 11h14M9 16h14M9 21h7" stroke="${ink}" stroke-width="2.4" stroke-linecap="round" fill="none"/>
  <rect x="20.5" y="18.5" width="6" height="6" fill="${accent}"/>
</svg>`;

await sharp(Buffer.from(og)).png({ compressionLevel: 9 }).toFile(join(publicDir, 'og.png'));
await sharp(Buffer.from(icon(48))).png().toFile(join(publicDir, 'favicon-48.png'));
await sharp(Buffer.from(icon(180))).png().toFile(join(publicDir, 'apple-touch-icon.png'));
