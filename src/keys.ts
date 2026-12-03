const MAX_FILE_NAME_BYTES = 240;

export function normalizeWord(word: string): string {
  return word
    .normalize('NFC')
    .replace(/[‘’ʼ]/g, "'")
    .replace(/\s+/g, ' ')
    .trim()
    .toLocaleLowerCase('en');
}

export function fileNameForKey(key: string): string | null {
  if (key === '') return null;
  const encoded = encodeURIComponent(key).replace(/^\.+$/, (dots) => '%2E'.repeat(dots.length));
  if (Buffer.byteLength(encoded) > MAX_FILE_NAME_BYTES) return null;
  return encoded;
}

export function shardIndexForKey(key: string, shardCount: number): number {
  let hash = 0x811c9dc5;
  for (let index = 0; index < key.length; index++) {
    hash ^= key.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0) % shardCount;
}

export function wiktionaryUrl(word: string): string {
  return `https://en.wiktionary.org/wiki/${encodeURIComponent(word.replace(/ /g, '_'))}`;
}
