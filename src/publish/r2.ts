import { Agent } from 'node:https';
import { DeleteObjectsCommand, ListObjectsV2Command, PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { normalizeEtag, r2SecretFromApiToken } from './keys.ts';
import type { ObjectStore, RemoteObject } from './sync.ts';

const CACHE_CONTROL = 'public, max-age=86400';

export interface R2Config {
  accountId: string;
  bucket: string;
  accessKeyId: string;
  secretAccessKey: string;
}

interface TokenVerifyResponse {
  success?: boolean;
  result?: { id?: string };
}

function requireEnv(name: string): string {
  const value = process.env[name];
  if (value === undefined || value === '') throw new Error(`Missing environment variable ${name}`);
  return value;
}

export async function r2ConfigFromEnv(bucket: string): Promise<R2Config> {
  const accountId = requireEnv('CLOUDFLARE_ACCOUNT_ID');
  const accessKeyId = process.env.R2_ACCESS_KEY_ID;
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;
  if (accessKeyId !== undefined && accessKeyId !== '' && secretAccessKey !== undefined && secretAccessKey !== '') {
    return { accountId, bucket, accessKeyId, secretAccessKey };
  }

  const apiToken = requireEnv('CLOUDFLARE_API_TOKEN');
  const response = await fetch('https://api.cloudflare.com/client/v4/user/tokens/verify', {
    headers: { authorization: `Bearer ${apiToken}` },
  });
  const body = (await response.json()) as TokenVerifyResponse;
  const tokenId = body.result?.id;
  if (body.success !== true || tokenId === undefined) throw new Error('The Cloudflare API token could not be verified');
  return { accountId, bucket, accessKeyId: tokenId, secretAccessKey: r2SecretFromApiToken(apiToken) };
}

export function createR2Store(config: R2Config, maxSockets: number): ObjectStore {
  const client = new S3Client({
    region: 'auto',
    endpoint: `https://${config.accountId}.r2.cloudflarestorage.com`,
    credentials: { accessKeyId: config.accessKeyId, secretAccessKey: config.secretAccessKey },
    maxAttempts: 5,
    requestHandler: { httpsAgent: new Agent({ keepAlive: true, maxSockets }) },
  });

  return {
    async *list(prefix: string): AsyncIterable<RemoteObject> {
      let continuationToken: string | undefined;
      do {
        const page = await client.send(
          new ListObjectsV2Command({ Bucket: config.bucket, Prefix: prefix, ContinuationToken: continuationToken }),
        );
        for (const object of page.Contents ?? []) {
          const etag = normalizeEtag(object.ETag);
          if (object.Key !== undefined && etag !== undefined) yield { key: object.Key, etag };
        }
        continuationToken = page.IsTruncated === true ? page.NextContinuationToken : undefined;
      } while (continuationToken !== undefined);
    },

    async put(key: string, body: Buffer): Promise<void> {
      await client.send(
        new PutObjectCommand({
          Bucket: config.bucket,
          Key: key,
          Body: body,
          ContentType: 'application/json; charset=utf-8',
          CacheControl: CACHE_CONTROL,
        }),
      );
    },

    async deleteMany(keys: readonly string[]): Promise<void> {
      await client.send(
        new DeleteObjectsCommand({
          Bucket: config.bucket,
          Delete: { Objects: keys.map((key) => ({ Key: key })), Quiet: true },
        }),
      );
    },
  };
}
