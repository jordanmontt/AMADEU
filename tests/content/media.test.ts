/**
 * Media files in the content folder (ADR 0044): every referenced file exists. Files that no
 * entry uses do not stop the publication; they are listed in Pendientes (ADR 0062).
 */
import { existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { artworkImagePaths, unusedMediaFiles } from '../../src/lib/content/media-files';
import { loadContent } from '../support/load-content';

describe.each([
  ['real content', 'src/content'],
  ['E2E fixture content', 'tests/fixtures/content'],
])('%s', (_name, contentDir) => {
  const content = loadContent(contentDir);
  const audioDir = join(contentDir, 'media', 'audio');
  const imageDir = resolve(contentDir, 'media', 'images');

  it('has an audio file for every recording', () => {
    const missing = content.recordings
      .map((recording) => recording.data.audio)
      .filter((file) => !existsSync(join(audioDir, file)));

    expect(missing).toEqual([]);
  });

  it('has an image file for every artwork, named through the @media alias (ADR 0063)', () => {
    const paths = artworkImagePaths(contentDir);

    expect(paths.filter((path) => !existsSync(path))).toEqual([]);
    expect(paths.filter((path) => !path.startsWith(`${imageDir}/`))).toEqual([]);
  });
});

describe('unusedMediaFiles', () => {
  it('finds the files that no entry uses (RF-72)', () => {
    const contentDir = 'tests/fixtures/content';

    expect(unusedMediaFiles(contentDir, loadContent(contentDir).recordings)).toEqual([
      'images/sin-usar.webp',
    ]);
  });
});
