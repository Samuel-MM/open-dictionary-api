import type { KaikkiExample, KaikkiLinkage, KaikkiSense } from './kaikki/types.ts';

export function definitionOf(sense: KaikkiSense): string | undefined {
  const glosses = sense.glosses ?? [];
  const last = glosses[glosses.length - 1];
  return last === undefined || last.trim() === '' ? undefined : last.trim();
}

export function parentDefinitionsOf(sense: KaikkiSense): string[] {
  return (sense.glosses ?? []).slice(0, -1).filter((gloss) => gloss.trim() !== '');
}

export function hasDefinition(sense: KaikkiSense): boolean {
  return definitionOf(sense) !== undefined && !(sense.tags ?? []).includes('no-gloss');
}

export function linkageWords(linkages: readonly KaikkiLinkage[] | undefined, exclude: string): string[] {
  const excluded = exclude.toLocaleLowerCase('en');
  const words = new Set<string>();
  for (const linkage of linkages ?? []) {
    const word = linkage.word?.trim();
    if (word !== undefined && word !== '' && word.toLocaleLowerCase('en') !== excluded) words.add(word);
  }
  return [...words];
}

export function usableExamples(sense: KaikkiSense): KaikkiExample[] {
  return (sense.examples ?? []).filter((example) => example.text !== undefined && example.text.trim() !== '');
}

export function firstExampleText(sense: KaikkiSense): string | undefined {
  const examples = usableExamples(sense);
  const preferred = examples.find((example) => example.type !== 'quotation') ?? examples[0];
  return preferred?.text?.trim();
}
