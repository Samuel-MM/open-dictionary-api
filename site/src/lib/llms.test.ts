import { describe, expect, it } from 'vitest';
import { en } from '@/i18n/en';
import { buildLlmsFullTxt, buildLlmsTxt, htmlToMarkdown } from './llms';
import { buildOpenApi } from './openapi';

const dashes = new RegExp(`[${String.fromCharCode(0x2013, 0x2014)}]`);

describe('htmlToMarkdown', () => {
  it('turns code tags into backticks and links into markdown links', () => {
    expect(htmlToMarkdown('Use <code>don\'t</code> or the <a href="https://kaikki.org">dump</a>.')).toBe(
      "Use `don't` or the [dump](https://kaikki.org).",
    );
  });

  it('drops any other tag', () => {
    expect(htmlToMarkdown('<strong>bold</strong> text')).toBe('bold text');
  });
});

describe('llms.txt', () => {
  const text = buildLlmsTxt();

  it('starts with the H1 and a blockquote summary, as the llms.txt format asks', () => {
    const [title, blank, quote] = text.split('\n');
    expect(title).toBe('# Open Dictionary API');
    expect(blank).toBe('');
    expect(quote).toBe(`> ${en.meta.home.description}`);
  });

  it('links the docs, the full markdown and the openapi spec', () => {
    expect(text).toContain('https://opendictionary.dev/docs/');
    expect(text).toContain('https://opendictionary.dev/llms-full.txt');
    expect(text).toContain('https://opendictionary.dev/openapi.json');
  });

  it('links the mcp server with its install command', () => {
    expect(text).toContain('[MCP server](https://www.npmjs.com/package/open-dictionary-mcp)');
    expect(text).toContain('`claude mcp add open-dictionary -- npx -y open-dictionary-mcp`');
  });

  it('has no html tags and no dashes', () => {
    expect(text).not.toMatch(/<\/?(code|a)\b/);
    expect(text).not.toMatch(dashes);
  });
});

describe('llms-full.txt', () => {
  it('explains how to install the mcp server', () => {
    const full = buildLlmsFullTxt();

    expect(full).toContain(`## ${en.docs.mcp.title}`);
    expect(full).toContain('"args": ["-y", "open-dictionary-mcp"]');
  });

  const text = buildLlmsFullTxt();

  it('includes every endpoint, every faq answer and the license', () => {
    expect(text).toContain('### GET /api/v2/entries/en/{word}');
    expect(text).toContain('### GET /api/v3/entries/en/{word}');
    expect(text).toContain('### GET /api/v3/translations/en/{word}');
    for (const item of Object.values(en.faq.items)) {
      expect(text).toContain(item.answer);
    }
    expect(text).toContain(en.docs.license.data);
  });

  it('has no html tags and no dashes', () => {
    expect(text).not.toMatch(/<\/?(code|a)\b/);
    expect(text).not.toMatch(dashes);
  });
});

describe('openapi.json', () => {
  const spec = buildOpenApi();

  it('describes the three routes on the api host', () => {
    expect(spec.servers[0].url).toBe('https://api.opendictionary.dev');
    expect(Object.keys(spec.paths)).toEqual([
      '/api/v2/entries/en/{word}',
      '/api/v3/entries/en/{word}',
      '/api/v3/translations/en/{word}',
    ]);
  });

  it('resolves every schema reference', () => {
    const refs = JSON.stringify(spec).match(/#\/components\/schemas\/\w+/g) ?? [];
    const names = Object.keys(spec.components.schemas);
    for (const ref of new Set(refs)) {
      expect(names).toContain(ref.split('/').pop());
    }
  });

  it('never uses a null example', () => {
    expect(JSON.stringify(spec)).not.toMatch(/"example":null/);
  });
});
