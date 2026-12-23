import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import { z } from 'zod';
import type { DictionaryClient, Lookup } from './client.ts';
import { defineWord, pronounceWord, translateWord } from './format.ts';
import { VERSION } from './version.ts';

const INSTRUCTIONS =
  'Look up English words in the Open Dictionary API, built from Wiktionary. Use define_word for meanings, examples, synonyms and antonyms, get_pronunciation for IPA and audio, and translate_word to translate an English word into another language. Only English headwords exist: to define a word from another language, translate it into English first. Data is under CC BY-SA 4.0, so credit Wiktionary when you quote definitions.';

const annotations = { readOnlyHint: true, idempotentHint: true, openWorldHint: true };

const word = z
  .string()
  .trim()
  .min(1)
  .max(100)
  .describe("An English word or expression, such as hello, ice cream or don't. Case does not matter.");

const partOfSpeech = z
  .string()
  .trim()
  .min(1)
  .max(40)
  .optional()
  .describe('Only show this part of speech, such as noun, verb, adjective or interjection.');

function text(value: string, isError = false): CallToolResult {
  return isError ? { content: [{ type: 'text', text: value }], isError } : { content: [{ type: 'text', text: value }] };
}

function json(value: unknown): CallToolResult {
  return text(JSON.stringify(value));
}

function failure(lookup: Exclude<Lookup<unknown>, { kind: 'found' }>, notFound: string): CallToolResult {
  switch (lookup.kind) {
    case 'notFound':
      return text(notFound, true);
    case 'rateLimited':
      return text('The dictionary received too many requests from this network. Wait a few seconds and try again.', true);
    case 'unavailable':
      return text('The dictionary did not answer as expected. Try again in a moment.', true);
    case 'unreachable':
      return text('Could not reach the dictionary. Check the internet connection and try again.', true);
  }
}

function notInDictionary(value: string): string {
  return `"${value}" is not in the dictionary. Check the spelling and remember that only English words are covered.`;
}

export function createServer(client: DictionaryClient): McpServer {
  const server = new McpServer({ name: 'open-dictionary', title: 'Open Dictionary', version: VERSION }, { instructions: INSTRUCTIONS });

  server.registerTool(
    'define_word',
    {
      title: 'Define an English word',
      description:
        'Get the meanings of an English word: definitions grouped by etymology and part of speech, usage labels, examples, synonyms, antonyms, inflected forms and a short pronunciation. Long entries are shortened; the result says how many senses were left out.',
      inputSchema: {
        word,
        part_of_speech: partOfSpeech,
        max_senses: z
          .number()
          .int()
          .min(1)
          .max(50)
          .default(5)
          .describe('Most senses to show for each part of speech. Defaults to 5.'),
        include_etymology: z.boolean().default(true).describe('Include a short etymology for each entry. Defaults to true.'),
      },
      annotations,
    },
    async (args) => {
      const lookup = await client.entry(args.word);
      if (lookup.kind !== 'found') return failure(lookup, notInDictionary(args.word));
      const outcome = defineWord(lookup.data, {
        partOfSpeech: args.part_of_speech,
        maxSenses: args.max_senses,
        includeEtymology: args.include_etymology,
      });
      if (outcome.kind === 'noPartOfSpeech') {
        return text(
          `"${args.word}" has no ${args.part_of_speech ?? ''} meaning. It is listed as: ${outcome.available.join(', ')}.`,
          true,
        );
      }
      return json(outcome.result);
    },
  );

  server.registerTool(
    'get_pronunciation',
    {
      title: 'Pronounce an English word',
      description:
        'Get how an English word is pronounced: IPA and enPR transcriptions by accent, links to audio recordings with their license and author, rhymes, homophones and hyphenation.',
      inputSchema: { word },
      annotations,
    },
    async (args) => {
      const lookup = await client.entry(args.word);
      if (lookup.kind !== 'found') return failure(lookup, notInDictionary(args.word));
      return json(pronounceWord(lookup.data));
    },
  );

  server.registerTool(
    'translate_word',
    {
      title: 'Translate an English word',
      description:
        'Translate an English word into other languages, with the sense and part of speech of each translation and a romanization when the script is not Latin. Without a language, lists translations into many languages and the names of every language available.',
      inputSchema: {
        word,
        language: z
          .string()
          .trim()
          .min(1)
          .max(60)
          .optional()
          .describe('Target language, by English name or code, such as Portuguese, pt, Japanese or ja.'),
        part_of_speech: partOfSpeech,
        max_results: z
          .number()
          .int()
          .min(1)
          .max(200)
          .default(25)
          .describe('Most translations to return. Defaults to 25.'),
      },
      annotations,
    },
    async (args) => {
      const lookup = await client.translations(args.word);
      if (lookup.kind !== 'found') {
        return failure(
          lookup,
          `No translations found for "${args.word}". The word may be missing from the dictionary or have no translations yet.`,
        );
      }
      const outcome = translateWord(lookup.data, {
        language: args.language,
        partOfSpeech: args.part_of_speech,
        maxResults: args.max_results,
      });
      if (outcome.kind === 'noLanguage') {
        return text(
          `"${args.word}" has no translations into ${args.language ?? 'that language'}. Use the language name in English, like Portuguese, or its code, like pt. Call translate_word without a language to see which languages are available.`,
          true,
        );
      }
      return json(outcome.result);
    },
  );

  return server;
}
