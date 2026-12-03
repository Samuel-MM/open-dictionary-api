import { describe, expect, it } from 'vitest';
import { parseEntry } from '../src/kaikki/parse.ts';

describe('parseEntry', () => {
  it('ignores blank, invalid and non English lines', () => {
    expect(parseEntry('')).toBeNull();
    expect(parseEntry('{not json')).toBeNull();
    expect(parseEntry('{"pos":"noun"}')).toBeNull();
    expect(parseEntry('{"word":"Haus","pos":"noun","lang_code":"de"}')).toBeNull();
  });

  it('drops heavy fields that the API never serves', () => {
    const entry = parseEntry(
      JSON.stringify({
        word: 'hello',
        pos: 'intj',
        lang_code: 'en',
        categories: ['x'],
        etymology_templates: [{}],
        head_templates: [{ name: 'en-intj', args: { 1: 'x' }, expansion: 'hello' }],
        senses: [{ glosses: ['A greeting.'], links: [['a', 'b']], categories: ['y'], examples: [{ text: 'Hi', bold_text_offsets: [[0, 2]] }] }],
      }),
    );
    expect(entry).toEqual({
      word: 'hello',
      pos: 'intj',
      lang_code: 'en',
      head_templates: [{ name: 'en-intj', expansion: 'hello' }],
      senses: [{ glosses: ['A greeting.'], examples: [{ text: 'Hi' }] }],
    });
  });

  it('turns the etymology number into an integer', () => {
    expect(parseEntry('{"word":"bank","pos":"noun","etymology_number":"2"}')?.etymology_number).toBe(2);
    expect(parseEntry('{"word":"bank","pos":"noun","etymology_number":"x"}')).not.toHaveProperty('etymology_number');
  });
});
