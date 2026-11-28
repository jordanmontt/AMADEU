// @ts-check
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';

const project = new URL('./', import.meta.url);
const inProject = (/** @type {string} */ path) => fileURLToPath(new URL(path, project));

/**
 * Builds from another content folder (the E2E fixtures) run from their own root,
 * `tests/e2e/site/`, with the project's source and public folders. Astro always writes its
 * generated files (content image imports, types) to `<root>/.astro/`, whatever `cacheDir`
 * says; with a shared root, a fixture build would overwrite the ones a running `astro dev`
 * uses, and every real image would break until `astro sync`.
 */
const fixtureBuild = process.env.CONTENT_DIR
  ? {
      root: inProject('tests/e2e/site/'),
      srcDir: inProject('src/'),
      publicDir: inProject('public/'),
      outDir: inProject('dist-e2e/'),
      cacheDir: inProject('node_modules/.astro-e2e/'),
    }
  : { cacheDir: './node_modules/.astro' };

/**
 * Artwork images are written as `@media/images/<file>` (ADR 0063): the one path the admin
 * panel stores both when an image is uploaded and when an existing one is picked. Astro hands
 * that path to Vite, which resolves it with this alias, in whichever content folder is built.
 */
const mediaAlias = {
  '@media': resolve(inProject('./'), process.env.CONTENT_DIR ?? 'src/content', 'media'),
};

// https://docs.astro.build/en/reference/configuration-reference/
export default defineConfig({
  output: 'static',
  // The site's public address, for the sitemap, canonical links and shared images (RT-44).
  // Set SITE_URL when building for the web; without it those absolute addresses are left out.
  ...(process.env.SITE_URL ? { site: process.env.SITE_URL } : {}),
  ...fixtureBuild,
  // Pages are built as folders and every link ends in "/". 'always' would be stricter, but
  // `astro dev` then refuses `/audio/<file>.mp3`, which the build serves fine (ADR 0050).
  trailingSlash: 'ignore',
  vite: { resolve: { alias: mediaAlias } },
});
