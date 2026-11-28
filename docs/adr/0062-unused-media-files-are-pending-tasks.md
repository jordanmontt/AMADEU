# 0062. Media files that no entry uses are pending tasks, not errors

- **Status:** Accepted; refines [0044](0044-media-in-the-repository.md)
- **Date:** 2026-11-28
- **Requirements:** RF-72

## Context

Until now a content test failed when an image or audio file in `src/content/media/` was not used by any entry, to keep the repository from growing with files nobody needs. A failing test stops the publication of the whole site.

On 2026-11-28 the Foundation's editor uploaded an image, created an entry with it, and then deleted the entry. The admin panel (Sveltia CMS) does not delete a file together with its entry, so the image stayed. From then on every change, his and the developer's, passed nothing to the site, and nobody was told: the site simply stopped updating.

Leftover files are a normal result of editing in the panel, not a broken site. They cost repository size, which [ADR 0044](0044-media-in-the-repository.md) already watches.

## Decision

- A media file that no entry uses **does not stop the publication**.
- It is listed on the Foundation's pending tasks page (`/admin/pendientes/`), under «Archivos sin usar», so the Foundation can delete it in the panel («Recursos») if it is not needed.
- A file that an entry names and that does not exist still stops the publication: the site cannot be built without it.

`src/lib/content/media-files.ts` finds the unused files; the content test and the page share it.

## Consequences

- Deleting an entry in the panel no longer blocks publishing.
- Unused files may stay in the repository until someone deletes them. The repository size check of ADR 0044 still applies.
- Other failures of the content checks still stop the publication without telling the Foundation. That is a separate decision, still open.
