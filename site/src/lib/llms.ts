import {
  curlExample,
  fetchExample,
  mcpCommand,
  mcpConfig,
  notFoundExample,
  translationsExample,
  v2Example,
  v3Example,
  v3Shape,
} from '@/content/examples';
import { en } from '@/i18n/en';
import { absoluteUrl, pagePath } from '@/i18n/routes';
import { API_ORIGIN, ROUTES } from '@/lib/playground';
import { GITHUB_URL, MCP_NPM_URL, SITE_NAME } from '@/lib/site';

export function htmlToMarkdown(html: string): string {
  return html
    .replace(/<a href="([^"]+)">([^<]+)<\/a>/g, '[$2]($1)')
    .replace(/<\/?code>/g, '`')
    .replace(/<[^>]+>/g, '');
}

const docsUrl = absoluteUrl(pagePath('en', 'docs'));
const homeUrl = absoluteUrl(pagePath('en', 'home'));
const d = en.docs;

function fence(lang: string, code: string): string {
  return `\`\`\`${lang}\n${code}\n\`\`\``;
}

function summary(): string {
  return [
    `# ${SITE_NAME}`,
    '',
    `> ${en.meta.home.description}`,
    '',
    `Base URL: ${API_ORIGIN}. ${en.englishOnly.text} ${en.how.lead}`,
  ].join('\n');
}

function faq(): string {
  return Object.values(en.faq.items)
    .map((item) => `### ${item.question}\n\n${item.answer}`)
    .join('\n\n');
}

export function buildLlmsTxt(): string {
  return [
    summary(),
    '',
    '## Docs',
    '',
    `- [API reference](${docsUrl}): ${en.meta.docs.description}`,
    `- [Full docs in Markdown](${absoluteUrl('/llms-full.txt')}): every endpoint, rule, error and example on one page.`,
    `- [OpenAPI 3.1 spec](${absoluteUrl('/openapi.json')}): machine readable description of every route and response.`,
    `- [MCP server](${MCP_NPM_URL}): ${htmlToMarkdown(d.mcp.text)} Install with \`${mcpCommand}\`.`,
    '',
    '## Endpoints',
    '',
    `- [GET ${ROUTES.v2}{word}](${API_ORIGIN}${ROUTES.v2}hello): ${htmlToMarkdown(d.endpoints.v2)}`,
    `- [GET ${ROUTES.v3}{word}](${API_ORIGIN}${ROUTES.v3}hello): ${d.endpoints.v3}`,
    `- [GET ${ROUTES.translations}{word}](${API_ORIGIN}${ROUTES.translations}hello): ${htmlToMarkdown(d.endpoints.translations)}`,
    '',
    '## Optional',
    '',
    `- [Home page](${homeUrl}): playground, quick start and FAQ.`,
    `- [Source code on GitHub](${GITHUB_URL}): pipeline that builds the data, MIT licensed.`,
    '- [kaikki.org English dump](https://kaikki.org/dictionary/English/): the whole dataset, for bulk use instead of crawling the API.',
    '',
  ].join('\n');
}

export function buildLlmsFullTxt(): string {
  return [
    summary(),
    '',
    `Docs: ${docsUrl}. OpenAPI: ${absoluteUrl('/openapi.json')}. Source: ${GITHUB_URL}.`,
    '',
    '## Quick start',
    '',
    en.quickstart.lead,
    '',
    fence('bash', curlExample),
    '',
    fence('js', fetchExample),
    '',
    `## ${en.migration.titleStart} dictionaryapi.dev${en.migration.titleEnd}`,
    '',
    `${en.migration.lead} ${en.migration.note}`,
    '',
    fence('diff', `- https://api.dictionaryapi.dev${ROUTES.v2}hello\n+ ${API_ORIGIN}${ROUTES.v2}hello`),
    '',
    `## ${d.endpoints.title}`,
    '',
    `${d.lead} ${htmlToMarkdown(d.endpoints.trimmed)}`,
    '',
    `### GET ${ROUTES.v2}{word}`,
    '',
    htmlToMarkdown(d.endpoints.v2),
    '',
    fence('json', v2Example),
    '',
    `### GET ${ROUTES.v3}{word}`,
    '',
    d.endpoints.v3,
    '',
    fence('json', v3Example),
    '',
    d.endpoints.shape,
    '',
    fence('text', v3Shape),
    '',
    `### GET ${ROUTES.translations}{word}`,
    '',
    htmlToMarkdown(d.endpoints.translations),
    '',
    fence('json', translationsExample),
    '',
    `## ${d.words.title}`,
    '',
    [d.words.case, d.words.apostrophe, d.words.spaces].map((rule) => `- ${htmlToMarkdown(rule)}`).join('\n'),
    '',
    `## ${d.errors.title}`,
    '',
    `${d.errors.text} ${htmlToMarkdown(d.errors.compat)}`,
    '',
    fence('js', notFoundExample),
    '',
    `## ${d.fairUse.title}`,
    '',
    [d.fairUse.limit, d.fairUse.cache, d.fairUse.dump].map(htmlToMarkdown).join(' '),
    '',
    `## ${d.cors.title}`,
    '',
    htmlToMarkdown(d.cors.text),
    '',
    `## ${d.mcp.title}`,
    '',
    htmlToMarkdown(d.mcp.text),
    '',
    fence('bash', mcpCommand),
    '',
    fence('json', mcpConfig),
    '',
    `## ${en.how.title}`,
    '',
    Object.values(en.how.steps)
      .map((step, index) => `${index + 1}. ${step.title}: ${step.text}`)
      .join('\n'),
    '',
    `## ${en.faq.title}`,
    '',
    faq(),
    '',
    `## ${d.license.title}`,
    '',
    [d.license.data, d.license.audio, d.license.code].join(' '),
    '',
  ].join('\n');
}
