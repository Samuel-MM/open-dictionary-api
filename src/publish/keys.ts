import { createHash } from 'node:crypto';

export function remoteKeyFor(relativePath: string): string {
  const separator = relativePath.lastIndexOf('/');
  const directory = relativePath.slice(0, separator + 1);
  const fileName = relativePath.slice(separator + 1);
  return `${directory}${decodeURIComponent(fileName)}`;
}

export function md5Hex(body: Buffer | string): string {
  return createHash('md5').update(body).digest('hex');
}

export function normalizeEtag(etag: string | undefined): string | undefined {
  return etag?.replace(/"/g, '').toLowerCase();
}

export function r2SecretFromApiToken(apiToken: string): string {
  return createHash('sha256').update(apiToken).digest('hex');
}
