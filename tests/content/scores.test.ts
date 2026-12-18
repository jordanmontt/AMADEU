/**
 * The scores of Sangre y Sueño, checked on the real content: every score page of the digital
 * archive that belongs to a poem is on the site, on that poem's page, with its signature.
 */
import { readFileSync } from 'node:fs';
import { parse } from 'yaml';
import { describe, expect, it } from 'vitest';
import type { ArtworkManifestItem } from '../../scripts/lib/import-artworks';
import { loadContent } from '../support/load-content';

const content = loadContent('src/content');
const manifest = parse(
  readFileSync('scripts/import/data/artworks-partituras.yml', 'utf8'),
) as ArtworkManifestItem[];
const SCORE_SIGNATURE = /^SYS-\d{2}-PAR-\d{2}\.tif$/;

function scoresOf(textId: string): string[] {
  return content.artworks
    .filter((entry) => entry.data.kind === 'score' && entry.data.texts.includes(textId))
    .map((entry) => entry.id);
}

describe('the scores of Sangre y Sueño (RF-84)', () => {
  it('has the 146 score pages of the poems, each with its poem and its signature', () => {
    const wrong = manifest
      .filter((item) => {
        const entry = content.artworks.find((artwork) => artwork.id === item.id);
        return (
          entry?.data.kind !== 'score' ||
          entry.data.texts.length !== 1 ||
          !SCORE_SIGNATURE.test(entry.data.sourceFile ?? '')
        );
      })
      .map((item) => item.id);

    expect(manifest).toHaveLength(146);
    expect(wrong).toEqual([]);
  });

  it('gives Cordillera Real its song score and its six pages for orchestra', () => {
    expect(scoresOf('cordillera-de-los-andes')).toHaveLength(8);
  });
});
