export const en = {
  meta: {
    home: {
      title: 'Open Dictionary API: a free dictionary API for English, no key',
      description:
        'Open and free dictionary API for English: 1.36 million words with definitions, audio, etymologies and translations from Wiktionary. No API key, no sign up. A drop-in dictionaryapi.dev alternative.',
    },
    docs: {
      title: 'API reference: endpoints, errors and limits | Open Dictionary API',
      description:
        'Reference for the free English dictionary API: v2 and v3 entries, translations, word rules, 404 handling, rate limit, CORS, caching and licenses.',
    },
    notFound: {
      title: 'Page not found | Open Dictionary API',
      description: 'This page does not exist. Go back to the Open Dictionary API home page or the docs.',
    },
    ogAlt: 'Open Dictionary API: a free English dictionary API with no key',
  },
  nav: {
    label: 'Main',
    home: 'Home',
    docs: 'Docs',
    github: 'GitHub',
    skip: 'Skip to content',
    language: 'Language',
    theme: 'Switch between light and dark theme',
  },
  englishOnly: {
    title: 'English only',
    text: 'The API and all dictionary content are in English. Words, definitions and examples come back in English.',
  },
  hero: {
    title: 'The open, free dictionary API for English',
    lead: 'Definitions, pronunciations, audio, etymologies and translations for 1.36 million English words, built from Wiktionary. No API key, no sign up, and a drop-in replacement for dictionaryapi.dev.',
    docs: 'Read the docs',
    github: 'View on GitHub',
    facts: {
      words: { value: '1.36M', label: 'English words and expressions' },
      audio: { value: '115K', label: 'audio clips with license and author' },
      translations: { value: '143K', label: 'words with translations' },
      key: { value: 'None', label: 'API key or sign up required' },
    },
  },
  playground: {
    label: 'Try it',
    route: 'Route',
    routes: {
      v2: 'v2 entries',
      v3: 'v3 entries',
      translations: 'Translations',
    },
    routeHints: {
      v2: 'Same response as dictionaryapi.dev.',
      v3: 'Full entry with etymologies, audio and relations.',
      translations: 'The word in hundreds of other languages.',
    },
    word: 'English word',
    placeholder: 'Type an English word',
    submit: 'Look up',
    loading: 'Looking up',
    examples: 'Examples',
    examplesNote: 'These are only examples. You can look up any of the about 1.36 million English words and expressions.',
    status: 'Status',
    time: 'Time',
    requestUrl: 'Request URL',
    curl: 'Same request with curl',
    copy: 'Copy',
    copied: 'Copied',
    response: 'Response',
    showAll: 'Show all',
    showLess: 'Show less',
    hiddenLines: 'more lines',
    idle: 'Choose an example or type a word, then press Look up.',
    empty: 'Type a word first.',
    notFound: 'That word is not in the dictionary. Check the spelling, use a straight apostrophe as in don\'t, and try again.',
    rateLimited: 'Too many lookups in a short time. Wait a few seconds and try again.',
    failed: 'The dictionary did not answer as expected. Try again in a moment.',
    network: 'Could not reach the dictionary. Check your connection and try again.',
  },
  quickstart: {
    title: 'Quick start',
    lead: 'Send a GET request. There is nothing to install and no key to manage.',
    terminal: 'Terminal',
    javascript: 'JavaScript',
    python: 'Python',
  },
  migration: {
    titleStart: 'Coming from',
    titleEnd: '?',
    lead: 'The v2 route keeps the same paths, fields and order. Change the host and keep the rest of your code.',
    note: 'One difference: an unknown word returns a 404 whose body is not JSON, so check the status code instead of reading the body.',
  },
  how: {
    title: 'How it works',
    lead: 'No application server and no database. Every word is a static JSON file served from the edge.',
    steps: {
      source: { title: 'Wiktionary', text: 'Volunteers write and review the entries.' },
      extract: { title: 'Wiktextract and kaikki.org', text: 'The English dump is parsed into structured data.' },
      build: { title: 'Monthly build', text: 'Each word is rebuilt from the latest dump every month.' },
      serve: { title: 'Static JSON on R2', text: 'Files sit behind a CDN and are cached for 24 hours.' },
    },
  },
  docsCta: {
    title: 'Everything else is in the docs',
    text: 'Endpoints, full response examples, word rules, errors, rate limit and licenses on one page.',
    link: 'Open the docs',
  },
  faq: {
    title: 'Frequently asked questions',
    items: {
      free: {
        question: 'Is the Open Dictionary API really free?',
        answer:
          'Yes. Every route is free, with no API key, no sign up and no paid plan. The only limit is fair use: up to 100 requests every 10 seconds from each IP address.',
      },
      lookup: {
        question: 'How do I get the definition of a word with the API?',
        answer:
          'Send a GET request to https://api.opendictionary.dev/api/v2/entries/en/ followed by the word, for example /api/v2/entries/en/hello. The response is JSON with the definitions, examples, phonetics, synonyms and antonyms of each meaning.',
      },
      alternative: {
        question: 'Can I use it instead of the Free Dictionary API at dictionaryapi.dev?',
        answer:
          'Yes. The v2 route returns the same fields in the same order as dictionaryapi.dev, so you only change the host. The one difference is the 404 for unknown words, whose body is not JSON.',
      },
      audio: {
        question: 'Does the API return pronunciations and audio?',
        answer:
          'Yes. The v3 route returns IPA pronunciations grouped by accent and about 115 thousand audio clips from Wikimedia Commons, each with MP3 and OGG links, license and author. The v2 route returns the same audio in the dictionaryapi.dev format.',
      },
      limit: {
        question: 'What is the rate limit?',
        answer:
          'Up to 100 requests every 10 seconds from each IP address. Above that the API answers with HTTP 429 for a few seconds. Responses are cached for 24 hours, so caching on your side keeps you well below the limit.',
      },
      source: {
        question: 'Where does the dictionary data come from?',
        answer:
          'From Wiktionary, extracted by Wiktextract and published by kaikki.org. The data is rebuilt every month from the latest dump and shared under CC BY-SA 4.0.',
      },
      languages: {
        question: 'Does it cover languages other than English?',
        answer:
          'The dictionary covers English words only. The translations route gives each English word in hundreds of other languages.',
      },
      browser: {
        question: 'Can I call the API straight from the browser?',
        answer:
          'Yes. Every response allows any origin through CORS, so a plain fetch works from any web page without a proxy.',
      },
      relations: {
        question: 'Does it return synonyms, antonyms and examples?',
        answer:
          'Yes. The v2 route returns synonyms, antonyms and an example for each definition. The v3 route adds hypernyms, hyponyms, derived and related terms, quotations and usage tags for every sense.',
      },
      commercial: {
        question: 'Can I use the API in a commercial app?',
        answer:
          'Yes. The API is free for any project, commercial or not. The dictionary data is under CC BY-SA 4.0, so credit Wiktionary and share any dictionary data you adapt under the same license. Each audio file has its own license, returned next to it.',
      },
      dataset: {
        question: 'Can I download the whole dictionary?',
        answer:
          'Yes. Download the English dump from kaikki.org, or build the same JSON files with the open source repository on GitHub. Please do that instead of crawling the API.',
      },
      mcp: {
        question: 'Can AI assistants like Claude, Cursor or VS Code use the dictionary?',
        answer:
          'Yes. Install the free MCP server with npx open-dictionary-mcp. It gives assistants three tools to define, pronounce and translate English words, and shortens long entries so they fit in the model context.',
      },
    },
  },
  docs: {
    title: 'API reference',
    lead: 'Three read only routes, all under one host. Responses are JSON in UTF-8.',
    toc: 'On this page',
    updated: 'Last updated',
    baseUrl: 'Base URL',
    machine: 'Also available as an <a href="/openapi.json">OpenAPI 3.1 spec</a> and as <a href="/llms-full.txt">plain text for AI assistants</a>.',
    example: 'Example',
    endpoints: {
      title: 'Endpoints',
      v2: 'Drop-in replacement for <code>api.dictionaryapi.dev</code>. Same fields, same order.',
      v3: 'Full entry: every etymology, pronunciations by accent, audio with license and author, inflected forms, senses with tags, examples and every kind of relation.',
      translations: 'Translations of the word into other languages, with part of speech and sense. <code>hello</code> alone has 884 of them.',
      trimmed: 'Real responses for <code>hello</code>, shortened.',
      shape: 'Arrays are always present. Optional fields are left out when Wiktionary has no value.',
    },
    words: {
      title: 'Word rules',
      case: 'Words are case insensitive: <code>Hello</code>, <code>HELLO</code> and <code>hello</code> return the same entry.',
      apostrophe: 'Use a straight apostrophe, as in <code>don\'t</code>. Typographic apostrophes are not found.',
      spaces: 'Expressions with more than one word use a regular space, URL encoded: <code>ice%20cream</code>.',
    },
    errors: {
      title: 'Errors',
      text: 'An unknown word returns HTTP 404. The body of a 404 is an HTML page, not JSON, and it may change. Always check the status code before reading the body.',
      compat: 'Unlike dictionaryapi.dev, v2 does not return a <code>No Definitions Found</code> JSON body.',
    },
    fairUse: {
      title: 'Fair use and rate limit',
      limit: 'Each IP address can make up to 100 requests every 10 seconds. There is no key and no paid plan.',
      cache: 'Please cache responses on your side when you can, and set a descriptive <code>User-Agent</code> if you send a lot of requests.',
      dump: 'Need the whole dataset? Download the <a href="https://kaikki.org/dictionary/English/">kaikki.org dump</a> or build it with the <a href="https://github.com/Samuel-MM/open-dictionary-api">repository</a> instead of crawling the API.',
    },
    cors: {
      title: 'CORS and caching',
      text: 'Responses are <code>application/json; charset=utf-8</code>, allow any origin (<code>Access-Control-Allow-Origin: *</code>) and are cached for 24 hours, so you can call the API straight from the browser.',
    },
    mcp: {
      title: 'MCP server for AI assistants',
      text: 'The <a href="https://www.npmjs.com/package/open-dictionary-mcp">open-dictionary-mcp</a> package lets Claude, Cursor, VS Code and other MCP clients use the dictionary through three tools: <code>define_word</code>, <code>get_pronunciation</code> and <code>translate_word</code>. It runs on your machine with Node.js 20 or newer, needs no key and shortens long entries so they fit in the model context.',
      claudeCode: 'Claude Code',
      config: 'Other clients, in their MCP configuration file',
    },
    license: {
      title: 'License and credits',
      data: 'Dictionary content comes from Wiktionary, extracted by Wiktextract and published by kaikki.org, under CC BY-SA 4.0. Every response carries the license and the Wiktionary source URLs.',
      audio: 'Audio files come from Wikimedia Commons. Each file has its own license and author, returned next to it.',
      code: 'The code of the API and of this website is MIT licensed.',
    },
  },
  footer: {
    data: 'Dictionary data from Wiktionary via Wiktextract and kaikki.org, under CC BY-SA 4.0. Audio from Wikimedia Commons, each file under its own license.',
    code: 'Code under the MIT license.',
  },
  notFound: {
    title: 'Page not found',
    text: 'This page does not exist. If you were looking up a word, use the playground on the home page.',
    home: 'Go to the home page',
    docs: 'Open the docs',
  },
};

export type Dict = typeof en;
