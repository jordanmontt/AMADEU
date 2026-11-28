/**
 * Media files in the content folder (ADR 0044) and which of them no entry uses (ADR 0062).
 *
 * The panel does not delete a file when its entry is deleted, so unused files are normal
 * leftovers of editing. They are listed in the Foundation's pending tasks instead of
 * stopping the publication.
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { parse } from 'yaml';
import type { Collections } from './collections';

export function filesIn(folder: string): string[] {
  return existsSync(folder)
    ? readdirSync(folder)
        .filter((name) => !name.startsWith('.'))
        .sort()
    : [];
}

/** How an artwork names its image: `@media/images/<file>`, resolved by an alias (ADR 0063). */
export const MEDIA_ALIAS = '@media/';

/**
 * Absolute path of the image of every artwork. Read from the raw files because Astro's
 * `image()` helper replaces the path with the optimized image. A path that does not use the
 * alias is returned as written, so the content test can report it.
 */
export function artworkImagePaths(contentDir: string): string[] {
  const folder = join(contentDir, 'artworks');
  return filesIn(folder).map((file) => {
    const data = parse(readFileSync(join(folder, file), 'utf8')) as { image: string };
    return data.image.startsWith(MEDIA_ALIAS)
      ? resolve(contentDir, 'media', data.image.slice(MEDIA_ALIAS.length))
      : data.image;
  });
}

/** Files in `media/images` and `media/audio` that no entry uses, as `images/…` and `audio/…`. */
export function unusedMediaFiles(
  contentDir: string,
  recordings: Collections['recordings'],
): string[] {
  const media = resolve(contentDir, 'media');
  const used = new Set([
    ...artworkImagePaths(contentDir),
    ...recordings.map((recording) => join(media, 'audio', recording.data.audio)),
  ]);
  return ['images', 'audio'].flatMap((kind) =>
    filesIn(join(media, kind))
      .map((file) => join(media, kind, file))
      .filter((path) => !used.has(path))
      .map((path) => relative(media, path)),
  );
}
