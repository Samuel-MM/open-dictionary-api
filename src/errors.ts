export interface ErrorBody {
  title: string;
  message: string;
  resolution: string;
}

export const NOT_FOUND_BODIES = {
  v2: {
    title: 'No Definitions Found',
    message: "Sorry pal, we couldn't find definitions for the word you were looking for.",
    resolution: 'You can try the search again at later time or head to the web instead.',
  },
  v3: {
    title: 'Word not found',
    message: "We couldn't find this word in the dictionary.",
    resolution: 'Check the spelling or try a related word.',
  },
  translations: {
    title: 'Translations not found',
    message: "We couldn't find translations for this word.",
    resolution: 'Check the spelling or look up the word itself to see its definitions.',
  },
} as const satisfies Record<string, ErrorBody>;
