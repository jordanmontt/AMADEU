# 0072. Scores are their own kind of image, shown apart from the drawings

- **Status:** Accepted
- **Date:** 2026-12-17
- **Requirements:** RF-78, RF-84

## Context

The digital archive holds 146 score pages of the poems of Sangre y Sueño: 124 pages of the clean scores typeset in 1996 (melody, chords and lyrics, some with corrections by hand), 16 pages of drafts, and six pages of an arrangement of «Cordillera Real» for orchestra. Images of the site are `artworks`, and every artwork linked to a text was shown among its drawings. A score among the drawings would break the poem's storyboard, and a score page needs more room than a panel.

## Decision

- **A new artwork kind, `score` («Partitura»),** in the schema, the admin and the gallery's filter.
- **`Catalog.scoresOf(text)`** gives a text's score pages in the order of the archive; `illustrationsOf` leaves scores out.
- **The text page shows a «Partituras» section** after the poem and its drawings, full width, with a call at the top (`pageCalls`).
- **The pages are imported** with `scripts/import/data/artworks-partituras.yml` from the archive copy, each with its signature (`SYS-NN-PAR-NN.tif`) as `sourceFile`. Five scores of songs outside Sangre y Sueño (folder `SYS-00`) are left for later.

## Consequences

- An editor makes a new score by choosing «Partitura» as the kind; nothing else changes.
- The gallery gains 146 pages, which its kind filter separates.
