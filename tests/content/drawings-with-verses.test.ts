/**
 * The block of drawings with verses ("Proyectos Block Dibujos Gris"), checked on the real
 * content: every drawing of the block that illustrates a poem of Sangre y Sueño is on the
 * site, on its poem's page, and carries the signature of its copy in the digital archive.
 */
import { readFileSync } from 'node:fs';
import { parse } from 'yaml';
import { describe, expect, it } from 'vitest';
import type { ArtworkManifestItem } from '../../scripts/lib/import-artworks';
import { loadContent } from '../support/load-content';

const content = loadContent('src/content');
const manifest = parse(
  readFileSync('scripts/import/data/artworks-sangre-y-sueno.yml', 'utf8'),
) as ArtworkManifestItem[];
const ARCHIVE_SIGNATURE = /^SYS-\d{2}-DIB-\d{2}\.tif$/;
/** Drawings of the block that were on the site before the block was imported whole. */
const ALREADY_ON_THE_SITE = [
  ...['dibujo-1a', 'dibujo-8', 'dibujo-8b', 'dibujo-8c', 'dibujo-8d', 'dibujo-9', 'dibujo-9a'],
  ...['dibujo-9b', 'dibujo-10', 'dibujo-10a', 'dibujo-10b', 'dibujo-10c', 'dibujo-10d'],
  ...['dibujo-10e', 'dibujo-11', 'dibujo-11a', 'dibujo-11b', 'dibujo-11c', 'dibujo-12'],
  ...['dibujo-12a', 'dibujo-12b', 'dibujo-12c', 'dibujo-12d', 'dibujo-12e', 'dibujo-12f'],
  ...['dibujo-12g', 'dibujo-13', 'dibujo-13a', 'dibujo-13c', 'dibujo-14', 'dibujo-14a'],
  ...['dibujo-14b', 'dibujo-15a', 'dibujo-15b', 'dibujo-15c', 'dibujo-15d', 'dibujo-27c'],
  'dibujo-29b',
];

function artwork(id: string) {
  return content.artworks.find((entry) => entry.id === id);
}

function drawingsOf(textId: string): string[] {
  return content.artworks
    .filter((entry) => entry.data.kind === 'drawing' && entry.data.texts.includes(textId))
    .map((entry) => entry.id);
}

describe('the drawings with verses of Sangre y Sueño (RF-79)', () => {
  it('has every drawing of the block on the site, with the poems it illustrates', () => {
    const missing = manifest
      .filter((item) => {
        const entry = artwork(item.id);
        return entry === undefined || !item.texts.every((text) => entry.data.texts.includes(text));
      })
      .map((item) => item.id);

    expect(manifest.length).toBeGreaterThan(150);
    expect(missing).toEqual([]);
  });

  it('names each drawing by its signature in the digital archive', () => {
    const block = [...manifest.map((item) => item.id), ...ALREADY_ON_THE_SITE];
    const unsigned = block.filter(
      (id) => !ARCHIVE_SIGNATURE.test(artwork(id)?.data.sourceFile ?? ''),
    );

    expect(unsigned).toEqual([]);
  });

  it('has the whole block: 201 drawings', () => {
    expect(manifest.length + ALREADY_ON_THE_SITE.length).toBe(201);
  });

  it('shows Encuentros with its sheet and its four panels', () => {
    expect(drawingsOf('encuentros')).toEqual([
      'dibujo-30',
      'dibujo-30a',
      'dibujo-30b',
      'dibujo-30c',
      'dibujo-30d',
    ]);
  });

  it('links the panels that were already on the site to their sheet', () => {
    const sheets = ['dibujo-1a', 'dibujo-15a', 'dibujo-27c', 'dibujo-29b'].map(
      (id) => artwork(id)?.data.sheet,
    );

    expect(sheets).toEqual(['dibujo-1', 'dibujo-15', 'dibujo-27', 'dibujo-29']);
  });
});
