# 0071. Drawings with verses carry their archive signature and keep its order

- **Status:** Accepted
- **Date:** 2026-12-17
- **Requirements:** RF-59, RF-68, RF-79

## Context

The block "Proyectos Block Dibujos Gris - Varios Dibujos con Versos" on the Foundation's disk holds 204 scans: for each song, one sheet of small drawings with verses and the panels cut from it, in the order of the verses (`30`, `30A`, `30B`…). Only 38 of them were on the site. In December 2026 the originals of Sangre y Sueño were copied into a digital archive outside the repository, one folder per poem, each file renamed with a signature such as `SYS-37-DIB-05.tif` (poem 37 of the 1981 book, drawing 5), listed with its SHA-256 in `indice.csv`. The copy keeps the block's order.

A poem's drawings were sorted by date, then by title. The block has no dates, so a song's panels came in alphabetical order of their titles, not in the order of its verses, and the sheet fell among them.

## Decision

- **The rest of the block is imported** with its own manifest, `scripts/import/data/artworks-sangre-y-sueno.yml`, read from the archive copy (`ARCHIVE_DIR`). The import script takes the manifest as an argument. Three sheets that hold only titles, with no drawing, are left out: 201 drawings in all.
- **`sourceFile` is the archive signature** for every drawing of the block, the 38 already on the site included. It says where the original is.
- **A poem's drawings keep the archive's order:** oldest first; for the same date, each sheet right before its panels, by `sourceFile`; drawings not traced to the archive last, by title (`Catalog.illustrationsOf`).
- **Titles, descriptions and links to poems are proposals** made by looking at each scan, marked with `review` for the Foundation to confirm in the admin.

## Consequences

- A poem's page shows its storyboard as Marcelo drew it, the sheet first and then each panel beside its verses.
- Re-running the first import (`artworks.yml`) with `--force` would put back the old file names of the 38 drawings; it must not be run that way.
- The 30 MB of new web images keep the repository well under its 1 GB limit.
