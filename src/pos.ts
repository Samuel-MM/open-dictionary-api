const PART_OF_SPEECH_NAMES: Readonly<Record<string, string>> = {
  adj: 'adjective',
  adv: 'adverb',
  intj: 'interjection',
  pron: 'pronoun',
  prep: 'preposition',
  conj: 'conjunction',
  det: 'determiner',
  num: 'numeral',
  name: 'proper noun',
  abbrev: 'abbreviation',
  punct: 'punctuation mark',
  prep_phrase: 'prepositional phrase',
  postp: 'postposition',
  romanization: 'romanization',
};

export function partOfSpeechName(pos: string): string {
  return PART_OF_SPEECH_NAMES[pos] ?? pos.replace(/_/g, ' ');
}
