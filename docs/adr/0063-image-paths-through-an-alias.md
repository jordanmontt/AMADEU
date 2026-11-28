# 0063. Artwork images are named through the `@media` alias

- **Status:** Accepted; replaces the image folder of [0055](0055-admin-panel-configuration.md)
- **Date:** 2026-11-28
- **Requirements:** RF-67, RT-32

## Context

Each artwork stored its image as a path relative to its file, `../media/images/<file>`, which Astro's `image()` resolves. The admin panel's image field had its own folder with that relative public path, beside the panel's global folder, which must have an absolute public path: `/src/content/media/images`. Both name the same directory.

On 2026-11-28 the Foundation's editor picked an image that was already in the archive, and the panel stored `/src/content/media/images/cuadro-10.webp`. The content check failed and the site stopped publishing. Uploads stored the relative path; only picking an existing image did not.

Sveltia CMS 5.0.3 matches each file to one folder when it loads, and a file in the global folder's directory is matched to the global folder. Picking it then stores the global public path, whatever the field says (read in `resolvePublicFolder`, `src/lib/services/assets/info.js`). No option changes that. It is logged as an upstream issue candidate.

Astro hands an image path that does not start with `.` to Vite, which resolves aliases. Sveltia accepts a public path starting with `@`, as some frameworks use.

## Decision

- Artworks name their image `@media/images/<file>`. The YAML value is quoted, because a plain value cannot start with `@`.
- The Astro config defines the alias `@media` as the `media` folder of the content being built: `src/content/media`, or the fixtures' folder for the E2E build.
- The panel's global folder is `src/content/media/images` with the public path `@media/images`. The image field has no folder of its own, so uploading and picking store the same path. Audio keeps its own folder in the recording's field; it is not matched to the global folder.
- The import script writes the same path.

## Consequences

- Picking an existing image and uploading one store the same path the site reads.
- All the artworks changed one line each.
- The path does not depend on where an entry file is, so content could move to its own repository (ADR 0044) without rewriting it.
- A path written another way, by hand or by a future panel version, still fails the content check before publishing.
- The panel's thumbnails resolve `@media/images/…` through the global folder; checked by hand in the panel after publishing.

## Rejected alternatives

- **Accept the absolute path the panel writes today** (`/src/content/media/images/…`), which Vite also resolves from the project root. Two path formats in the content, both tied to the current folder layout, and the E2E build, which has another root, could not use it.
- **Remove the panel's global folder** so only the field's folder exists. Untested in Sveltia 5.0.3, and the source suggests existing images might no longer be offered at all.
