import type { KaikkiEntry, KaikkiSound } from './kaikki/types.ts';
import { commonsFileUrl, normalizeCommonsFileName } from './licenses.ts';
import type { AudioMetadataIndex, License } from './licenses.ts';

const ACCENT_BY_TAG: Readonly<Record<string, string>> = {
  US: 'US',
  'General-American': 'US',
  UK: 'UK',
  'Received-Pronunciation': 'UK',
  'Standard-Southern-British': 'UK',
  England: 'UK',
  Australia: 'AU',
  Canada: 'CA',
  'New-Zealand': 'NZ',
  Ireland: 'IE',
  Scotland: 'SCO',
  'South-Africa': 'ZA',
  India: 'IN',
  'South-Asia': 'IN',
};

const ACCENT_BY_FILE_PREFIX: Readonly<Record<string, string>> = {
  us: 'US',
  uk: 'UK',
  gb: 'UK',
  au: 'AU',
  ca: 'CA',
  nz: 'NZ',
  ie: 'IE',
  za: 'ZA',
  in: 'IN',
};

export interface Pronunciation {
  ipa?: string;
  enpr?: string;
  accents: string[];
  tags: string[];
  note?: string;
}

export interface AudioClip {
  file: string;
  mp3Url?: string;
  oggUrl?: string;
  accents: string[];
  tags: string[];
  note?: string;
  text?: string;
  sourceUrl: string;
  license?: License;
  author?: string;
}

export interface SoundSummary {
  pronunciations: Pronunciation[];
  audio: AudioClip[];
  rhymes: string[];
  homophones: string[];
}

export function accentsOf(tags: readonly string[] = [], audioFile?: string): string[] {
  const accents = new Set<string>();
  for (const tag of tags) {
    const accent = ACCENT_BY_TAG[tag];
    if (accent !== undefined) accents.add(accent);
  }
  if (accents.size === 0 && audioFile !== undefined) {
    const prefix = /^en[-_]([a-z]{2})[-_]/i.exec(audioFile)?.[1]?.toLowerCase();
    const accent = prefix === undefined ? undefined : ACCENT_BY_FILE_PREFIX[prefix];
    if (accent !== undefined) accents.add(accent);
  }
  return [...accents];
}

function present(value: string | undefined): value is string {
  return value !== undefined && value !== '';
}

function toPronunciation(sound: KaikkiSound): Pronunciation {
  const tags = sound.tags ?? [];
  return {
    ...(present(sound.ipa) ? { ipa: sound.ipa } : {}),
    ...(present(sound.enpr) ? { enpr: sound.enpr } : {}),
    accents: accentsOf(tags),
    tags,
    ...(present(sound.note) ? { note: sound.note } : {}),
  };
}

function toAudioClip(sound: KaikkiSound, file: string, metadata: AudioMetadataIndex): AudioClip {
  const tags = sound.tags ?? [];
  const meta = metadata.get(file);
  return {
    file,
    ...(present(sound.mp3_url) ? { mp3Url: sound.mp3_url } : {}),
    ...(present(sound.ogg_url) ? { oggUrl: sound.ogg_url } : {}),
    accents: accentsOf(tags, file),
    tags,
    ...(present(sound.note) ? { note: sound.note } : {}),
    ...(present(sound.text) ? { text: sound.text } : {}),
    sourceUrl: commonsFileUrl(file),
    ...(meta?.license === undefined ? {} : { license: meta.license }),
    ...(present(meta?.author) ? { author: meta.author } : {}),
  };
}

export function summarizeSounds(entries: readonly KaikkiEntry[], metadata: AudioMetadataIndex): SoundSummary {
  const pronunciations = new Map<string, Pronunciation>();
  const audio = new Map<string, AudioClip>();
  const rhymes = new Set<string>();
  const homophones = new Set<string>();

  for (const entry of entries) {
    for (const sound of entry.sounds ?? []) {
      if (sound.audio !== undefined && sound.audio !== '') {
        const file = normalizeCommonsFileName(sound.audio);
        if (!audio.has(file) && (sound.mp3_url !== undefined || sound.ogg_url !== undefined)) {
          audio.set(file, toAudioClip(sound, file, metadata));
        }
      } else if (sound.ipa !== undefined || sound.enpr !== undefined) {
        const key = [sound.ipa ?? '', sound.enpr ?? '', (sound.tags ?? []).join(','), sound.note ?? ''].join('|');
        if (!pronunciations.has(key)) pronunciations.set(key, toPronunciation(sound));
      } else if (sound.rhymes !== undefined) {
        rhymes.add(sound.rhymes);
      } else if (sound.homophone !== undefined) {
        homophones.add(sound.homophone);
      }
    }
  }

  return {
    pronunciations: [...pronunciations.values()],
    audio: [...audio.values()],
    rhymes: [...rhymes],
    homophones: [...homophones],
  };
}
