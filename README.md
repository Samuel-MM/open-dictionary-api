# Open Dictionary API

A free and open English dictionary API. No API key, no sign up, no rate plans.

```
https://api.opendictionary.dev
```

The data comes from [Wiktionary](https://en.wiktionary.org), extracted by
[Wiktextract](https://github.com/tatuylonen/wiktextract) and published by [kaikki.org](https://kaikki.org).
It covers about 1.36 million English words and expressions, with pronunciations, audio, etymologies,
inflected forms, examples, synonyms, antonyms and translations into hundreds of languages. The data is
rebuilt every month from the latest Wiktionary dump.

Every word is pre-built as a static JSON file and served from object storage behind a CDN, so there is
no application server or database to slow down or go offline.

## Endpoints

| Route | Description |
|---|---|
| `GET /api/v2/entries/en/{word}` | Drop-in replacement for `api.dictionaryapi.dev`. Same fields and order. The 404 response differs, see [Errors](#errors). |
| `GET /api/v3/entries/en/{word}` | Full entry: every etymology, pronunciations by accent, audio with license and author, inflected forms, all senses with tags, examples and quotations, and every kind of relation. |
| `GET /api/v3/translations/en/{word}` | Translations of the word into other languages, with part of speech and sense. |

- Words are case insensitive: `Hello`, `HELLO` and `hello` return the same entry.
- Use a straight apostrophe in words like `don't`. Typographic apostrophes (`don’t`) are not found.
- Multi word expressions use a regular space, URL encoded: `/api/v3/entries/en/ice%20cream`.
- Responses are JSON (`application/json; charset=utf-8`), allow any origin (CORS) and are cached for 24 hours.

## Quick start

```bash
curl https://api.opendictionary.dev/api/v2/entries/en/hello
```

```js
const response = await fetch('https://api.opendictionary.dev/api/v3/entries/en/hello');
if (response.ok) {
  const entry = await response.json();
  console.log(entry.entries[0].partsOfSpeech[0].senses[0].definition);
}
```

## Migrating from dictionaryapi.dev

Change the host and keep everything else:

```diff
- https://api.dictionaryapi.dev/api/v2/entries/en/hello
+ https://api.opendictionary.dev/api/v2/entries/en/hello
```

The v2 response keeps the exact shape of `dictionaryapi.dev`, so existing clients work without
changes. The only difference is the 404 response for unknown words, described in [Errors](#errors).

## Response examples

The examples below are real responses for `hello`, shortened where marked with `...`.

### v2: `GET /api/v2/entries/en/hello`

```json
[
  {
    "word": "hello",
    "phonetic": "/hɛˈloʊ/",
    "phonetics": [
      {
        "text": "/həˈləʊ/",
        "audio": "https://upload.wikimedia.org/wikipedia/commons/transcoded/4/48/En-uk-hello.ogg/En-uk-hello.ogg.mp3",
        "sourceUrl": "https://commons.wikimedia.org/wiki/File:En-uk-hello.ogg",
        "license": { "name": "CC BY 3.0 us", "url": "https://creativecommons.org/licenses/by/3.0/us/deed.en" }
      },
      { "text": "/hɛˈloʊ/", "audio": "" }
    ],
    "meanings": [
      {
        "partOfSpeech": "interjection",
        "definitions": [
          {
            "definition": "A greeting (salutation) said when meeting someone or acknowledging someone’s arrival or presence.",
            "synonyms": [],
            "antonyms": [],
            "example": "Hello, everyone."
          },
          {
            "definition": "A greeting used when answering the telephone.",
            "synonyms": [],
            "antonyms": [],
            "example": "Hello? How may I help you?"
          }
        ],
        "synonyms": ["ciao", "good morning", "good day", "greetings", "hi"],
        "antonyms": ["goodbye"]
      }
    ],
    "license": { "name": "CC BY-SA 4.0", "url": "https://creativecommons.org/licenses/by-sa/4.0" },
    "sourceUrls": ["https://en.wiktionary.org/wiki/hello"]
  }
]
```

### v3: `GET /api/v3/entries/en/hello`

```json
{
  "word": "hello",
  "entries": [
    {
      "word": "hello",
      "etymology": "First attested in 1826. From holla, hollo (attested 1588). ...",
      "pronunciations": [
        { "ipa": "/hɛˈloʊ/", "accents": ["US"], "tags": ["General-American"] },
        { "enpr": "hĕ-lō'", "accents": [], "tags": [] }
      ],
      "audio": [
        {
          "file": "En-uk-hello.ogg",
          "mp3Url": "https://upload.wikimedia.org/wikipedia/commons/transcoded/4/48/En-uk-hello.ogg/En-uk-hello.ogg.mp3",
          "oggUrl": "https://upload.wikimedia.org/wikipedia/commons/4/48/En-uk-hello.ogg",
          "accents": ["UK"],
          "tags": ["UK"],
          "sourceUrl": "https://commons.wikimedia.org/wiki/File:En-uk-hello.ogg",
          "license": { "name": "CC BY 3.0 us", "url": "https://creativecommons.org/licenses/by/3.0/us/deed.en" },
          "author": "Association Shtooka, Judith Franck"
        }
      ],
      "rhymes": ["-ɛləʊ", "-əʊ"],
      "homophones": ["hallow (salary-celery merger)"],
      "hyphenation": [],
      "wikipedia": ["Thomas Edison"],
      "partsOfSpeech": [
        {
          "partOfSpeech": "interjection",
          "headword": "hello",
          "forms": [
            { "form": "hullo", "tags": ["UK", "alternative"] },
            { "form": "hallo", "tags": ["UK", "alternative", "dated"] }
          ],
          "relations": {
            "synonyms": [
              { "word": "ciao" },
              { "word": "hello there", "tags": ["informal"] }
            ],
            "antonyms": [{ "word": "goodbye" }]
          },
          "senses": [
            {
              "definition": "A greeting (salutation) said when meeting someone or acknowledging someone’s arrival or presence.",
              "parentDefinitions": [],
              "tags": [],
              "topics": [],
              "examples": [{ "text": "Hello, everyone.", "type": "example" }],
              "relations": {
                "coordinateTerms": [
                  { "word": "bye", "tags": ["informal"] },
                  { "word": "farewell", "tags": ["formal"] }
                ]
              }
            }
          ]
        },
        { "partOfSpeech": "noun", "...": "..." },
        { "partOfSpeech": "verb", "...": "..." }
      ]
    }
  ],
  "license": { "name": "CC BY-SA 4.0", "url": "https://creativecommons.org/licenses/by-sa/4.0" },
  "sourceUrls": ["https://en.wiktionary.org/wiki/hello"]
}
```

#### v3 shape

```text
{
  word, license, sourceUrls,
  entries: [{                         one per etymology and spelling (bank, Bank)
    word, etymologyNumber?, etymology?,
    pronunciations: [{ ipa?, enpr?, accents, tags, note? }],      accents: US, UK, AU, CA, NZ, IE, SCO, ZA, IN
    audio: [{ file, mp3Url?, oggUrl?, accents, tags, sourceUrl, license?, author? }],
    rhymes, homophones, hyphenation, wikipedia,
    partsOfSpeech: [{
      partOfSpeech, headword?,
      forms: [{ form, tags }],
      relations: { synonyms?, antonyms?, hypernyms?, hyponyms?, meronyms?, holonyms?,
                   troponyms?, coordinateTerms?, related?, derived? },
      senses: [{
        definition, parentDefinitions, tags, topics, qualifier?,
        examples: [{ text, type: "example" | "quotation", reference?, translation? }],
        relations, formOf?, altOf?
      }]
    }]
  }]
}
```

Arrays are always present. Fields marked with `?` are omitted when Wiktionary has no value, and
`relations` only contains the kinds that exist for that word.

### Translations: `GET /api/v3/translations/en/hello`

```json
{
  "word": "hello",
  "translations": [
    {
      "word": "hello",
      "partOfSpeech": "interjection",
      "language": "Portuguese",
      "languageCode": "pt",
      "translation": "olá",
      "sense": "greeting"
    },
    {
      "word": "hello",
      "partOfSpeech": "interjection",
      "language": "Japanese",
      "languageCode": "ja",
      "translation": "今日は",
      "sense": "greeting",
      "roman": "konnichi wa"
    },
    {
      "word": "hello",
      "partOfSpeech": "interjection",
      "language": "Abkhaz",
      "languageCode": "ab",
      "translation": "бзиара жәбааит",
      "sense": "greeting",
      "roman": "bzjara ẑʷbaajtʼ",
      "tags": ["plural"],
      "note": "to more than one person"
    }
  ],
  "license": { "name": "CC BY-SA 4.0", "url": "https://creativecommons.org/licenses/by-sa/4.0" },
  "sourceUrls": ["https://en.wiktionary.org/wiki/hello"]
}
```

Each item has `word`, `partOfSpeech`, `language`, `languageCode` and `translation`. The fields `sense`,
`roman`, `tags` and `note` appear when Wiktionary has them. `hello` alone has 884 translations.

### Errors

Unknown words return HTTP 404. Check the status code, not the body: the body of a 404 is not JSON
and its content may change. Unlike `dictionaryapi.dev`, v2 does not return a `No Definitions Found`
JSON body.

```js
const response = await fetch('https://api.opendictionary.dev/api/v2/entries/en/notaword');
if (response.status === 404) {
  console.log('Word not found');
}
```

## Fair use

The API is free and has no keys. Please cache responses on your side when you can, and set a
descriptive `User-Agent` if you send a lot of requests. If you need the whole dataset, download the
[kaikki.org dump](https://kaikki.org/dictionary/English/) or build it yourself with this repository
instead of crawling the API.

## Building the data

Requires Node.js 24 or newer.

```bash
npm install
npm run download      # kaikki.org English dump, about 3.4 GB
npm run shard         # splits the dump by word into data/shards and lists audio files
npm run audio-meta    # license and author of every audio file from Wikimedia Commons (resumable)
npm run build:data    # writes out/ and data/stats.json
npm run serve         # local server on http://localhost:8787
npm run compat        # compares v2 with api.dictionaryapi.dev for compat/words.txt
```

Set `WIKIMEDIA_USER_AGENT` to identify yourself to the Wikimedia API, as their
[User-Agent policy](https://meta.wikimedia.org/wiki/User-Agent_policy) asks.

### Publishing to Cloudflare R2

```bash
npm run publish:r2 -- --dry-run   # shows what would be uploaded and deleted
npm run publish:r2                # uploads new and changed words, removes words that no longer exist
```

Only objects whose content changed are uploaded. The command reads these environment variables:

| Variable | Description |
|---|---|
| `CLOUDFLARE_ACCOUNT_ID` | Cloudflare account ID. |
| `R2_ACCESS_KEY_ID` | Access key of an R2 API token with Object Read & Write on the bucket. |
| `R2_SECRET_ACCESS_KEY` | Secret of the same token. |
| `R2_BUCKET` | Bucket name. Defaults to `open-dictionary-api`. |
| `PUBLISH_CONCURRENCY` | Parallel uploads. Defaults to `256`. |

## MCP server

`mcp/` holds an [MCP](https://modelcontextprotocol.io) server that lets AI assistants call the API through
three tools: `define_word`, `get_pronunciation` and `translate_word`. It shortens long entries so they fit in
a model's context. It has its own `package.json`; see [mcp/README.md](mcp/README.md) for setup.

```bash
claude mcp add open-dictionary -- npx -y open-dictionary-mcp
```

## Website

The documentation site for [opendictionary.dev](https://opendictionary.dev) lives in `site/`. It is a static
[Astro](https://astro.build) site in English, Spanish and Brazilian Portuguese, with a React playground that
calls the live API. It has its own `package.json` and requires Node.js 24 or newer.

```bash
npm --prefix site install
npm run site:dev      # local server on http://localhost:4321
npm run site:check    # astro check and unit tests
npm run site:build    # static output in site/dist
```

Pushes to `main` that touch `site/` build the site and deploy `site/dist` to the Cloudflare Pages project
`open-dictionary-site` through `.github/workflows/site.yml`. The workflow needs the `CLOUDFLARE_API_TOKEN`
and `CLOUDFLARE_ACCOUNT_ID` repository secrets.

`npm --prefix site run og` regenerates the Open Graph image and the PNG icons in `site/public/`.

## Quality

```bash
npm run lint
npm run typecheck
npm test
```

## License

The code in this repository is available under the MIT license.

Dictionary content comes from Wiktionary and is available under
[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0). Every response carries the license and
the Wiktionary source URLs. Audio files come from Wikimedia Commons, each under its own license, which
is returned next to the file.
