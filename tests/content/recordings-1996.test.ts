/**
 * The songs recorded in 1996, checked on the real content: every recording of the folder
 * "Sangre y Sueño ProAudio 1996" is on the site, among the versions of its song.
 */
import { existsSync, readFileSync } from 'node:fs';
import { parse } from 'yaml';
import { describe, expect, it } from 'vitest';
import type { RecordingManifestItem } from '../../scripts/lib/import-recordings';
import { loadContent } from '../support/load-content';

const content = loadContent('src/content');
const manifest = parse(
  readFileSync('scripts/import/data/recordings-1996.yml', 'utf8'),
) as RecordingManifestItem[];

describe('the songs recorded in 1996 (RF-85)', () => {
  it('has the 48 recordings of 1996 that were missing, each with its audio and its song', () => {
    const missing = manifest
      .filter((item) => {
        const entry = content.recordings.find((recording) => recording.id === item.id);
        const audio = entry?.data.audio ?? 'missing';
        return (
          entry?.data.collection !== 'Sangre y Sueño (1995–1996)' ||
          entry.data.texts.length === 0 ||
          !existsSync(`src/content/media/audio/${audio}`)
        );
      })
      .map((item) => item.id);

    expect(manifest).toHaveLength(48);
    expect(missing).toEqual([]);
  });

  it('gives Alcalde de la Canción its recording of 1996', () => {
    const alcalde = content.recordings.filter(
      (recording) =>
        recording.data.texts.includes('alcalde-de-la-cancion') && recording.data.date === '1996',
    );

    expect(alcalde.map((recording) => recording.id)).toContain('alcalde-de-la-cancion-1996');
  });
});
