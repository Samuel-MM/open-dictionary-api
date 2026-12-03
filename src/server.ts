import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import type { Server } from 'node:http';
import { join } from 'node:path';
import { NOT_FOUND_BODIES } from './errors.ts';
import { resolveRoute } from './routes.ts';

const JSON_HEADERS = {
  'content-type': 'application/json; charset=utf-8',
  'access-control-allow-origin': '*',
  'cache-control': 'public, max-age=86400',
};

async function readObject(outDir: string, objectPath: string): Promise<string | null> {
  try {
    return await readFile(join(outDir, objectPath), 'utf8');
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return null;
    throw error;
  }
}

export function createDictionaryServer(outDir: string): Server {
  return createServer((request, response) => {
    const pathname = new URL(request.url ?? '/', 'http://localhost').pathname;
    const resolved = resolveRoute(pathname);

    if (request.method !== 'GET' && request.method !== 'HEAD') {
      response.writeHead(405, { ...JSON_HEADERS, allow: 'GET, HEAD' }).end();
      return;
    }
    if (resolved.kind === 'unknown') {
      response.writeHead(404, JSON_HEADERS).end(JSON.stringify(NOT_FOUND_BODIES.v3));
      return;
    }
    if (resolved.kind === 'not-found') {
      response.writeHead(404, JSON_HEADERS).end(JSON.stringify(NOT_FOUND_BODIES[resolved.route]));
      return;
    }

    readObject(outDir, resolved.objectPath).then(
      (body) => {
        if (body === null) response.writeHead(404, JSON_HEADERS).end(JSON.stringify(NOT_FOUND_BODIES[resolved.route]));
        else response.writeHead(200, JSON_HEADERS).end(body);
      },
      () => {
        response.writeHead(500, JSON_HEADERS).end(
          JSON.stringify({
            title: 'Something went wrong',
            message: 'The server could not read this word right now.',
            resolution: 'Please try again in a moment.',
          }),
        );
      },
    );
  });
}
