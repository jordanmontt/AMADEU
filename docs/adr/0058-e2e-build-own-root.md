# 0058. The E2E site is built from its own Astro root

- **Status:** Accepted
- **Date:** 2026-11-28
- **Requirements:** RT §11 (testing)

## Context

The E2E tests build the site from the fixture content (`CONTENT_DIR=tests/fixtures/content`). That build already had its own `cacheDir`. Astro still writes its generated files to `<root>/.astro/`, and there is no setting to move them. One of those files, `content-assets.mjs`, maps each content image to its file.

A fixture build therefore replaced the map that a running `astro dev` was using. Every real image then failed with `LocalImageUsedWrongly` until `astro sync` regenerated the file. It happened on 2026-11-28, while the user browsed the site.

## Decision

A build with `CONTENT_DIR` runs with `tests/e2e/site/` as its Astro root:
- its source, public files and output are the project's own: `srcDir`, `publicDir` and `outDir: dist-e2e`;
- its cache is `node_modules/.astro-e2e/`;
- `contentDir` is an absolute path, so the content loaders and the audio route find the same folder from either root.

## Consequences

- E2E runs no longer touch the files the dev server uses, so both can run at once.
- If Astro adds a setting for the generated-files folder, this root can go. The gap is logged as an upstream issue candidate.

## Rejected alternatives

- **Run `astro sync` after the E2E tests:** the dev server stays broken while the tests run.
- **Just document "don't run both at once":** it already happened once, and it would happen again.
