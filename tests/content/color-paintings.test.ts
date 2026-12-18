/**
 * The colour paintings of Sangre y Sueño, checked on the real content: every painting of the
 * digital archive that goes with a poem is on the site and leads to that poem.
 */
import { readFileSync } from 'node:fs';
import { parse } from 'yaml';
import { describe, expect, it } from 'vitest';
import type { ArtworkManifestItem } from '../../scripts/lib/import-artworks';
import { loadContent } from '../support/load-content';

const content = loadContent('src/content');
const manifest = parse(
  readFileSync('scripts/import/data/artworks-pinturas.yml', 'utf8'),
) as ArtworkManifestItem[];

function artwork(id: string) {
  return content.artworks.find((entry) => entry.id === id);
}

describe('the colour paintings of Sangre y Sueño (RF-87)', () => {
  it('has the paintings that were missing, each with its poem and its signature', () => {
    const wrong = manifest
      .filter((item) => {
        const entry = artwork(item.id);
        return (
          entry?.data.texts.length !== 1 ||
          !/^SYS-\d{2}-DIB-\d{2}\.tif$/.test(entry.data.sourceFile ?? '')
        );
      })
      .map((item) => item.id);

    expect(manifest).toHaveLength(12);
    expect(wrong).toEqual([]);
  });

  it('leads «Luna Andina» from its watercolour to its poem', () => {
    expect(artwork('cuadro-10')?.data.texts).toEqual(['la-enamorada-del-sol']);
  });
});
