import { readFile } from 'node:fs/promises';

const HOST = 'opendictionary.dev';
const KEY = '40dddbc0f500d7b46f633d9c52053957';
const EXTRA = ['/llms.txt', '/llms-full.txt', '/openapi.json'];

const sitemap = await readFile(new URL('../dist/sitemap-0.xml', import.meta.url), 'utf8');
const pages = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
const urlList = [...new Set([...pages, ...EXTRA.map((path) => `https://${HOST}${path}`)])];

const response = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `https://${HOST}/${KEY}.txt`, urlList }),
});

console.log(`IndexNow answered ${response.status} for ${urlList.length} URLs`);
if (!response.ok && response.status !== 202) process.exit(1);
