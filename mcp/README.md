# Open Dictionary MCP server

An [MCP](https://modelcontextprotocol.io) server that gives AI assistants a free English dictionary:
definitions, examples, synonyms, antonyms, pronunciations, audio and translations for about 1.36 million
English words and expressions, built from [Wiktionary](https://en.wiktionary.org).

It calls the [Open Dictionary API](https://opendictionary.dev). There is no API key and nothing to sign up for.

## Tools

| Tool | What it does |
|---|---|
| `define_word` | Definitions grouped by etymology and part of speech, with usage labels, examples, synonyms, antonyms, inflected forms, a short IPA and a short etymology. |
| `get_pronunciation` | IPA and enPR transcriptions by accent, audio recordings with license and author, rhymes, homophones and hyphenation. |
| `translate_word` | Translations of an English word into other languages, with sense, part of speech and romanization. Filter by language name or code. |

Long entries are shortened so they fit in a model's context. A word like `set` has more than a hundred
senses: `define_word` shows 5 per part of speech by default and says how many were left out. Use
`max_senses` and `part_of_speech` to see more.

## Install

Requires Node.js 20 or newer.

### Claude Code

```bash
claude mcp add open-dictionary -- npx -y open-dictionary-mcp
```

### Claude Desktop, Cursor, Windsurf and other clients

Add this to the client's MCP configuration file (`claude_desktop_config.json`, `.cursor/mcp.json` and so on):

```json
{
  "mcpServers": {
    "open-dictionary": {
      "command": "npx",
      "args": ["-y", "open-dictionary-mcp"]
    }
  }
}
```

### VS Code

Add this to `.vscode/mcp.json`:

```json
{
  "servers": {
    "open-dictionary": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "open-dictionary-mcp"]
    }
  }
}
```

## Examples

Ask your assistant things like:

- "What does serendipity mean? Give me an example."
- "How do you pronounce hello in British English? Is there audio?"
- "How do you say bank, the financial institution, in Portuguese?"
- "List the noun senses of set."

## Notes

- Only English headwords exist. To look up a word from another language, translate it into English first.
- Words are case insensitive. Typographic apostrophes are converted, so `don’t` finds `don't`.
- The API allows up to 100 requests every 10 seconds from each IP address.
- To point the server at another deployment of the API, set `OPEN_DICTIONARY_API_URL`.

## License

The code is MIT licensed. Dictionary content comes from Wiktionary, extracted by
[Wiktextract](https://github.com/tatuylonen/wiktextract) and published by [kaikki.org](https://kaikki.org),
under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Audio files come from Wikimedia
Commons, each under its own license, which the server returns next to the file.
