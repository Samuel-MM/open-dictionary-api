import { describe, expect, it } from 'vitest';
import { commonsQueryUrl, parseCommonsResponse, stripHtml } from '../src/audio/commons.ts';
import { commonsFileUrl, normalizeCommonsFileName } from '../src/licenses.ts';

describe('Commons file names', () => {
  it('normalizes like MediaWiki titles', () => {
    expect(normalizeCommonsFileName('File:en-us-ice cream.ogg')).toBe('En-us-ice_cream.ogg');
    expect(commonsFileUrl('en-us-ice cream.ogg')).toBe('https://commons.wikimedia.org/wiki/File:En-us-ice_cream.ogg');
  });
});

describe('parseCommonsResponse', () => {
  it('reads license, url and plain text author', () => {
    const result = parseCommonsResponse({
      query: {
        pages: [
          {
            title: 'File:En-us-bank.ogg',
            imageinfo: [
              {
                extmetadata: {
                  LicenseShortName: { value: 'CC BY-SA 3.0' },
                  LicenseUrl: { value: 'https://creativecommons.org/licenses/by-sa/3.0' },
                  Artist: { value: '<a href="//commons.wikimedia.org/wiki/User:X">X &amp; Y</a>' },
                },
              },
            ],
          },
          { title: 'File:Public domain.ogg', imageinfo: [{ extmetadata: { LicenseShortName: { value: 'Public domain' } } }] },
          { title: 'File:Gone.ogg', missing: true },
        ],
      },
    });
    expect(result.get('En-us-bank.ogg')).toEqual({
      license: { name: 'CC BY-SA 3.0', url: 'https://creativecommons.org/licenses/by-sa/3.0' },
      author: 'X & Y',
    });
    expect(result.get('Public_domain.ogg')).toEqual({ license: { name: 'Public domain' } });
    expect(result.get('Gone.ogg')).toEqual({});
  });

  it('strips markup from author fields', () => {
    expect(stripHtml('<span>Jane&nbsp;Doe</span>\n')).toBe('Jane Doe');
  });

  it('asks for at most the requested titles', () => {
    const url = new URL(commonsQueryUrl(['A.ogg', 'B.ogg']));
    expect(url.searchParams.get('titles')).toBe('File:A.ogg|File:B.ogg');
    expect(url.searchParams.get('iiextmetadatafilter')).toBe('LicenseShortName|LicenseUrl|Artist');
  });
});
