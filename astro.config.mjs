// @ts-check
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
});
