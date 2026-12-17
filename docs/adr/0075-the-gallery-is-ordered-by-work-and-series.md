# 0075. The gallery is ordered by work, then by series

- **Status:** Accepted
- **Date:** 2026-12-17
- **Requirements:** RF-89

## Context

The gallery was one grid, oldest first. The Foundation asked to order the drawings and paintings that are not from Sangre y Sueño in a section of their own. On the disk, Marcelo kept them in series (horses, faces and hands, Huamán Poma, García Lorca…), about 570 works in some 1,170 images, since many folders hold each sheet and the panels cut from it. Artworks had a free-text `series` field that nothing used.

## Decision

- **A new collection, `series`** (`src/content/series/<id>.yml`: title, order, description). An artwork names its series by title, and the integrity check reports a series that does not exist. The admin offers the series as a choice.
- **`Catalog.galleryGroups()`** gives the gallery's sections: the pictures of each published work (of its texts, its printed pages, its cover and its chronology), then each series in its order, then the rest («Otras imágenes»). A picture goes in the first section that claims it. Inside a section, pictures follow the archive's order: by date, then by their place on the disk (a sheet before its panels).
- **The gallery page shows one section per group**, each a filter group, so a filter hides the sections it leaves empty.
- **Pictures outside Sangre y Sueño are imported straight from the disk** (read only), their `sourceFile` being their path on it, until the Foundation agrees where to copy the 93 GB of originals.

## Consequences

- A new series is one file in the admin; its pictures choose it.
- The folder «Dibujos Folder Amarillo 4 — Algunos de Camila» stays out: its drawings may not be Marcelo's.
