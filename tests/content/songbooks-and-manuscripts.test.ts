/**
 * The songbooks and manuscripts of Sangre y Sueño, checked on the real content: every page
 * of the digital archive where a poem was typed or written by hand before or after the book
 * of 1981 is on the site, on that poem's page, oldest first.
 */
import { readFileSync } from 'node:fs';
import { parse } from 'yaml';
import { describe, expect, it } from 'vitest';
import type { ArtworkManifestItem } from '../../scripts/lib/import-artworks';
import { loadContent } from '../support/load-content';

const content = loadContent('src/content');
const manifest = parse(
  readFileSync('scripts/import/data/artworks-cancioneros.yml', 'utf8'),
) as ArtworkManifestItem[];
const PAGE_SIGNATURE = /^SYS-\d{2}-(CAN|MAN)-\d{2}\.tif$/;

describe('the songbooks and manuscripts of Sangre y Sueño (RF-86)', () => {
  it('has every page of the songbooks and manuscripts, each with its poem and its signature', () => {
    const wrong = manifest
      .filter((item) => {
        const entry = content.artworks.find((artwork) => artwork.id === item.id);
        return (
          entry?.data.kind !== 'manuscript' ||
          entry.data.texts.length === 0 ||
          !PAGE_SIGNATURE.test(entry.data.sourceFile ?? '')
        );
      })
      .map((item) => item.id);

    // The 106 typed and handwritten pages of the poems' folders, less four second scans of
    // a page and a press cutting, which belongs with the presentation of 1981.
    expect(manifest).toHaveLength(101);
    expect(wrong).toEqual([]);
  });

  it('keeps one copy of a page scanned twice', () => {
    const twice = [
      'SYS-19-CAN-03.tif',
      'SYS-20-CAN-02.tif',
      'SYS-22-CAN-03.tif',
      'SYS-39-CAN-02.tif',
    ];

    expect(
      content.artworks.filter((artwork) => twice.includes(artwork.data.sourceFile ?? '')),
    ).toEqual([]);
  });

  it('gives Alcalde de la Canción its notebook, its two songbooks and its typed sheet', () => {
    const alcalde = content.artworks
      .filter(
        (artwork) =>
          artwork.data.kind === 'manuscript' &&
          artwork.data.texts.includes('alcalde-de-la-cancion'),
      )
      .map((artwork) => artwork.data.sourceFile)
      .sort();

    expect(alcalde).toEqual([
      'SYS-04-CAN-01.tif',
      'SYS-04-CAN-02.tif',
      'SYS-04-MAN-01.tif',
      'SYS-04-MAN-02.tif',
    ]);
  });
});
