export const curlExample = 'curl https://api.opendictionary.dev/api/v2/entries/en/hello';

export const mcpCommand = 'claude mcp add open-dictionary -- npx -y open-dictionary-mcp';

export const mcpConfig = `{
  "mcpServers": {
    "open-dictionary": {
      "command": "npx",
      "args": ["-y", "open-dictionary-mcp"]
    }
  }
}`;

export const fetchExample = `const response = await fetch('https://api.opendictionary.dev/api/v3/entries/en/hello');
if (response.ok) {
  const entry = await response.json();
  console.log(entry.entries[0].partsOfSpeech[0].senses[0].definition);
}`;

export const notFoundExample = `const response = await fetch('https://api.opendictionary.dev/api/v2/entries/en/notaword');
if (response.status === 404) {
  console.log('Word not found');
}`;

export const v2Example = `[
  {
    "word": "hello",
    "phonetic": "/hɛˈloʊ/",
    "phonetics": [
      {
        "text": "/həˈləʊ/",
        "audio": "https://upload.wikimedia.org/wikipedia/commons/transcoded/4/48/En-uk-hello.ogg/En-uk-hello.ogg.mp3",
        "sourceUrl": "https://commons.wikimedia.org/wiki/File:En-uk-hello.ogg",
        "license": { "name": "CC BY 3.0 us", "url": "https://creativecommons.org/licenses/by/3.0/us/deed.en" }
      }
    ],
    "meanings": [
      {
        "partOfSpeech": "interjection",
        "definitions": [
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
]`;

export const v3Example = `{
  "word": "hello",
  "entries": [
    {
      "word": "hello",
      "etymology": "First attested in 1826. From holla, hollo (attested 1588). ...",
      "pronunciations": [
        { "ipa": "/hɛˈloʊ/", "accents": ["US"], "tags": ["General-American"] }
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
          "forms": [{ "form": "hullo", "tags": ["UK", "alternative"] }],
          "relations": {
            "synonyms": [{ "word": "ciao" }],
            "antonyms": [{ "word": "goodbye" }]
          },
          "senses": [
            {
              "definition": "A greeting (salutation) said when meeting someone or acknowledging someone’s arrival or presence.",
              "parentDefinitions": [],
              "tags": [],
              "topics": [],
              "examples": [{ "text": "Hello, everyone.", "type": "example" }],
              "relations": {}
            }
          ]
        }
      ]
    }
  ],
  "license": { "name": "CC BY-SA 4.0", "url": "https://creativecommons.org/licenses/by-sa/4.0" },
  "sourceUrls": ["https://en.wiktionary.org/wiki/hello"]
}`;

export const v3Shape = `{
  word, license, sourceUrls,
  entries: [{
    word, etymologyNumber?, etymology?,
    pronunciations: [{ ipa?, enpr?, accents, tags, note? }],
    audio: [{ file, mp3Url?, oggUrl?, accents, tags, sourceUrl, license?, author? }],
    rhymes, homophones, hyphenation, wikipedia,
    partsOfSpeech: [{
      partOfSpeech, headword?,
      forms: [{ form, tags }],
      relations: { synonyms?, antonyms?, hypernyms?, hyponyms?, meronyms?, holonyms?,
                   troponyms?, coordinateTerms?, related?, derived? },
      senses: [{
        definition, parentDefinitions, tags, topics, qualifier?,
        examples: [{ text, type, reference?, translation? }],
        relations, formOf?, altOf?
      }]
    }]
  }]
}`;

export const translationsExample = `{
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
    }
  ],
  "license": { "name": "CC BY-SA 4.0", "url": "https://creativecommons.org/licenses/by-sa/4.0" },
  "sourceUrls": ["https://en.wiktionary.org/wiki/hello"]
}`;
