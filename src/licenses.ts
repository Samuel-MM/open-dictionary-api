export interface License {
  name: string;
  url?: string;
}

export interface AudioMetadata {
  license?: License;
  author?: string;
}

export type AudioMetadataIndex = ReadonlyMap<string, AudioMetadata>;

export const WIKTIONARY_LICENSE: License = {
  name: 'CC BY-SA 4.0',
  url: 'https://creativecommons.org/licenses/by-sa/4.0',
};

export function normalizeCommonsFileName(fileName: string): string {
  const underscored = fileName.trim().replace(/^File:/i, '').replace(/ /g, '_');
  return underscored.charAt(0).toUpperCase() + underscored.slice(1);
}

export function commonsFileUrl(fileName: string): string {
  return `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(normalizeCommonsFileName(fileName))}`;
}
