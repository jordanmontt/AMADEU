import { resolve } from 'node:path';

/**
 * Folder that holds the content collections and their media, as an absolute path. Defaults
 * to `src/content`; the E2E tests build the site from `tests/fixtures/content` instead, from
 * another Astro root, so a relative path would not name the same folder for every reader.
 */
export const contentDir = resolve(process.env.CONTENT_DIR ?? 'src/content');
