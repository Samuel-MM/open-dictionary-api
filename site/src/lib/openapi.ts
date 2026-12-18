import { translationsExample, v2Example, v3Example } from '@/content/examples';
import { en } from '@/i18n/en';
import { absoluteUrl, pagePath } from '@/i18n/routes';
import { API_ORIGIN, ROUTES } from '@/lib/playground';
import { GITHUB_URL, SITE_NAME } from '@/lib/site';

const stringArray = { type: 'array', items: { type: 'string' } };

const license = {
  type: 'object',
  required: ['name'],
  properties: {
    name: { type: 'string', example: 'CC BY-SA 4.0' },
    url: { type: 'string', format: 'uri', example: 'https://creativecommons.org/licenses/by-sa/4.0' },
  },
};

const sourceUrls = { ...stringArray, example: ['https://en.wiktionary.org/wiki/hello'] };

const wordParameter = {
  name: 'word',
  in: 'path',
  required: true,
  description:
    'English word or expression, case insensitive. Use a straight apostrophe (don\'t) and a URL encoded space for expressions (ice%20cream).',
  schema: { type: 'string', minLength: 1 },
  examples: {
    word: { summary: 'Single word', value: 'hello' },
    expression: { summary: 'Expression with a space', value: 'ice cream' },
    apostrophe: { summary: 'Word with an apostrophe', value: "don't" },
  },
};

const notFound = {
  description:
    'The word is not in the dictionary. The body is an HTML page, not JSON, and may change: check the status code only.',
  content: { 'text/html': { schema: { type: 'string' }, example: '<!DOCTYPE html><html><body>Not Found</body></html>' } },
};

const tooManyRequests = {
  description: 'More than 100 requests in 10 seconds from the same IP address. Wait a few seconds and retry.',
  content: { 'text/html': { schema: { type: 'string' }, example: '<!DOCTYPE html><html><body>Too Many Requests</body></html>' } },
};

const relationList = { type: 'array', items: { $ref: '#/components/schemas/Relation' } };

export function buildOpenApi() {
  return {
    openapi: '3.1.0',
    info: {
      title: SITE_NAME,
      version: '3.0.0',
      summary: 'Free English dictionary API with no API key, built from Wiktionary.',
      description: `${en.meta.home.description} Every response is static JSON served from a CDN, allows any origin through CORS and is cached for 24 hours.`,
      license: { name: 'CC BY-SA 4.0 (data), MIT (code)', url: 'https://creativecommons.org/licenses/by-sa/4.0/' },
      contact: { name: SITE_NAME, url: GITHUB_URL },
    },
    externalDocs: { description: 'API reference', url: absoluteUrl(pagePath('en', 'docs')) },
    servers: [{ url: API_ORIGIN, description: 'Production' }],
    security: [],
    tags: [
      { name: 'Entries', description: 'Dictionary entries for English words.' },
      { name: 'Translations', description: 'Translations of English words into other languages.' },
    ],
    paths: {
      [`${ROUTES.v2}{word}`]: {
        get: {
          operationId: 'getEntryV2',
          tags: ['Entries'],
          summary: 'Get an entry in the dictionaryapi.dev format',
          description:
            'Drop-in replacement for api.dictionaryapi.dev: same paths, fields and order. Returns an array with one item per etymology.',
          parameters: [wordParameter],
          responses: {
            '200': {
              description: 'The word was found.',
              content: {
                'application/json': {
                  schema: { type: 'array', items: { $ref: '#/components/schemas/V2Entry' } },
                  example: JSON.parse(v2Example),
                },
              },
            },
            '404': notFound,
            '429': tooManyRequests,
          },
        },
      },
      [`${ROUTES.v3}{word}`]: {
        get: {
          operationId: 'getEntryV3',
          tags: ['Entries'],
          summary: 'Get the full entry for a word',
          description:
            'Every etymology, pronunciations by accent, audio with license and author, inflected forms, senses with tags, examples and every kind of relation.',
          parameters: [wordParameter],
          responses: {
            '200': {
              description: 'The word was found.',
              content: {
                'application/json': { schema: { $ref: '#/components/schemas/V3Response' }, example: JSON.parse(v3Example) },
              },
            },
            '404': notFound,
            '429': tooManyRequests,
          },
        },
      },
      [`${ROUTES.translations}{word}`]: {
        get: {
          operationId: 'getTranslations',
          tags: ['Translations'],
          summary: 'Get translations of an English word',
          description: 'Translations of the word into hundreds of other languages, with part of speech and sense.',
          parameters: [wordParameter],
          responses: {
            '200': {
              description: 'The word has translations.',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/TranslationsResponse' },
                  example: JSON.parse(translationsExample),
                },
              },
            },
            '404': notFound,
            '429': tooManyRequests,
          },
        },
      },
    },
    components: {
      schemas: {
        License: license,
        V2Entry: {
          type: 'object',
          required: ['word', 'phonetics', 'meanings', 'license', 'sourceUrls'],
          properties: {
            word: { type: 'string', example: 'hello' },
            phonetic: { type: 'string', example: '/hɛˈloʊ/' },
            phonetics: {
              type: 'array',
              items: {
                type: 'object',
                required: ['audio'],
                properties: {
                  text: { type: 'string', example: '/həˈləʊ/' },
                  audio: {
                    type: 'string',
                    description: 'MP3 URL, or an empty string when there is no audio.',
                    example: 'https://upload.wikimedia.org/wikipedia/commons/transcoded/4/48/En-uk-hello.ogg/En-uk-hello.ogg.mp3',
                  },
                  sourceUrl: { type: 'string', format: 'uri', example: 'https://commons.wikimedia.org/wiki/File:En-uk-hello.ogg' },
                  license: { $ref: '#/components/schemas/License' },
                },
              },
            },
            meanings: {
              type: 'array',
              items: {
                type: 'object',
                required: ['partOfSpeech', 'definitions', 'synonyms', 'antonyms'],
                properties: {
                  partOfSpeech: { type: 'string', example: 'interjection' },
                  definitions: {
                    type: 'array',
                    items: {
                      type: 'object',
                      required: ['definition', 'synonyms', 'antonyms'],
                      properties: {
                        definition: { type: 'string', example: 'A greeting used when answering the telephone.' },
                        synonyms: stringArray,
                        antonyms: stringArray,
                        example: { type: 'string', example: 'Hello? How may I help you?' },
                      },
                    },
                  },
                  synonyms: { ...stringArray, example: ['hi', 'greetings'] },
                  antonyms: { ...stringArray, example: ['goodbye'] },
                },
              },
            },
            license: { $ref: '#/components/schemas/License' },
            sourceUrls,
          },
        },
        Relation: {
          type: 'object',
          required: ['word'],
          properties: {
            word: { type: 'string', example: 'ciao' },
            sense: { type: 'string', example: 'greeting' },
            tags: { ...stringArray, example: ['informal'] },
            topics: { ...stringArray, example: ['communication'] },
            qualifier: { type: 'string', example: 'informal' },
            english: { type: 'string', example: 'goodbye' },
            roman: { type: 'string', example: 'ciao' },
          },
        },
        Reference: {
          type: 'object',
          required: ['word'],
          properties: {
            word: { type: 'string', example: 'run' },
            extra: { type: 'string', example: 'past participle' },
          },
        },
        Relations: {
          type: 'object',
          properties: {
            synonyms: relationList,
            antonyms: relationList,
            hypernyms: relationList,
            hyponyms: relationList,
            meronyms: relationList,
            holonyms: relationList,
            troponyms: relationList,
            coordinateTerms: relationList,
            related: relationList,
            derived: relationList,
          },
        },
        Sense: {
          type: 'object',
          required: ['definition', 'parentDefinitions', 'tags', 'topics', 'examples', 'relations'],
          properties: {
            definition: { type: 'string', example: 'A greeting said when meeting someone.' },
            parentDefinitions: stringArray,
            tags: { ...stringArray, example: ['informal'] },
            topics: { ...stringArray, example: ['communication'] },
            qualifier: { type: 'string', example: 'chiefly British' },
            examples: {
              type: 'array',
              items: {
                type: 'object',
                required: ['text', 'type'],
                properties: {
                  text: { type: 'string', example: 'Hello, everyone.' },
                  type: { type: 'string', enum: ['example', 'quotation'], example: 'example' },
                  reference: { type: 'string', example: '1883, Robert Louis Stevenson, Treasure Island' },
                  translation: { type: 'string', example: 'Hello, everyone.' },
                  roman: { type: 'string', example: 'konnichi wa' },
                },
              },
            },
            relations: { $ref: '#/components/schemas/Relations' },
            formOf: { type: 'array', items: { $ref: '#/components/schemas/Reference' } },
            altOf: { type: 'array', items: { $ref: '#/components/schemas/Reference' } },
          },
        },
        V3Entry: {
          type: 'object',
          required: ['word', 'pronunciations', 'audio', 'rhymes', 'homophones', 'hyphenation', 'wikipedia', 'partsOfSpeech'],
          properties: {
            word: { type: 'string', example: 'hello' },
            etymologyNumber: { type: 'integer', example: 1 },
            etymology: { type: 'string', example: 'First attested in 1826. From holla, hollo (attested 1588).' },
            pronunciations: {
              type: 'array',
              items: {
                type: 'object',
                required: ['accents', 'tags'],
                properties: {
                  ipa: { type: 'string', example: '/hɛˈloʊ/' },
                  enpr: { type: 'string', example: 'hĕ-lōʹ' },
                  accents: { ...stringArray, example: ['US'] },
                  tags: { ...stringArray, example: ['General-American'] },
                  note: { type: 'string', example: 'stressed' },
                },
              },
            },
            audio: {
              type: 'array',
              items: {
                type: 'object',
                required: ['file', 'accents', 'tags', 'sourceUrl'],
                properties: {
                  file: { type: 'string', example: 'En-uk-hello.ogg' },
                  note: { type: 'string', example: 'stressed' },
                  text: { type: 'string', example: 'Audio (UK)' },
                  mp3Url: {
                    type: 'string',
                    format: 'uri',
                    example: 'https://upload.wikimedia.org/wikipedia/commons/transcoded/4/48/En-uk-hello.ogg/En-uk-hello.ogg.mp3',
                  },
                  oggUrl: { type: 'string', format: 'uri', example: 'https://upload.wikimedia.org/wikipedia/commons/4/48/En-uk-hello.ogg' },
                  accents: { ...stringArray, example: ['UK'] },
                  tags: { ...stringArray, example: ['UK'] },
                  sourceUrl: { type: 'string', format: 'uri', example: 'https://commons.wikimedia.org/wiki/File:En-uk-hello.ogg' },
                  license: { $ref: '#/components/schemas/License' },
                  author: { type: 'string', example: 'Association Shtooka, Judith Franck' },
                },
              },
            },
            rhymes: { ...stringArray, example: ['-əʊ'] },
            homophones: { ...stringArray, example: ['hallow'] },
            hyphenation: { type: 'array', items: stringArray, example: [['hel', 'lo']] },
            wikipedia: { ...stringArray, example: ['Thomas Edison'] },
            partsOfSpeech: {
              type: 'array',
              items: {
                type: 'object',
                required: ['partOfSpeech', 'forms', 'relations', 'senses'],
                properties: {
                  partOfSpeech: { type: 'string', example: 'interjection' },
                  headword: { type: 'string', example: 'hello' },
                  forms: {
                    type: 'array',
                    items: {
                      type: 'object',
                      required: ['form', 'tags'],
                      properties: { form: { type: 'string', example: 'hullo' }, tags: { ...stringArray, example: ['UK', 'alternative'] } },
                    },
                  },
                  relations: { $ref: '#/components/schemas/Relations' },
                  senses: { type: 'array', items: { $ref: '#/components/schemas/Sense' } },
                },
              },
            },
          },
        },
        V3Response: {
          type: 'object',
          required: ['word', 'entries', 'license', 'sourceUrls'],
          properties: {
            word: { type: 'string', example: 'hello' },
            entries: { type: 'array', items: { $ref: '#/components/schemas/V3Entry' } },
            license: { $ref: '#/components/schemas/License' },
            sourceUrls,
          },
        },
        TranslationsResponse: {
          type: 'object',
          required: ['word', 'translations', 'license', 'sourceUrls'],
          properties: {
            word: { type: 'string', example: 'hello' },
            translations: {
              type: 'array',
              items: {
                type: 'object',
                required: ['word', 'partOfSpeech', 'language', 'languageCode', 'translation'],
                properties: {
                  word: { type: 'string', example: 'hello' },
                  partOfSpeech: { type: 'string', example: 'interjection' },
                  language: { type: 'string', example: 'Portuguese' },
                  languageCode: { type: 'string', example: 'pt' },
                  translation: { type: 'string', example: 'olá' },
                  sense: { type: 'string', example: 'greeting' },
                  roman: { type: 'string', example: 'konnichi wa' },
                  tags: { ...stringArray, example: ['formal'] },
                  note: { type: 'string', example: 'used when answering the phone' },
                },
              },
            },
            license: { $ref: '#/components/schemas/License' },
            sourceUrls,
          },
        },
      },
    },
  };
}
