# 0073. Songbook and manuscript pages are their own kind of image, oldest first

- **Status:** Accepted
- **Date:** 2026-12-17
- **Requirements:** RF-78, RF-86

## Context

Before the book of 1981, Marcelo typed his songs in six songbooks (1968–1981) and on loose sheets, and wrote drafts by hand. In 1995 and 1996 some came back in «Fuego desvelado» and in a notebook of cuecas. The digital archive holds 101 such pages of the poems of Sangre y Sueño. They are not drawings, and they are not the printed page of 1981, which RF-83 shows as the poem's «Página original». Together they show how each poem changed over the years.

## Decision

- **A new artwork kind, `manuscript` («Cancionero o manuscrito»),** in the schema, the admin and the gallery's filter, for any page where a poem was typed or written, by hand or by machine.
- **`Catalog.manuscriptsOf(text)`** gives a text's pages oldest first (by date, then by archive signature, undated pages last); `illustrationsOf` leaves them out, as it does scores ([ADR 0072](0072-scores-are-their-own-kind.md)).
- **The text page shows a «Cancioneros y manuscritos» section** after the scores, full width, with a call at the top. «Página original» keeps the page of the book of 1981 only.
- **The pages are imported** with `scripts/import/data/artworks-cancioneros.yml`, each with its signature (`SYS-NN-CAN-NN.tif` or `SYS-NN-MAN-NN.tif`). Second scans of the same sheet are left out, and so is a press cutting, which belongs with the presentation of 1981.

## Consequences

- Approximate dates (the sixth songbook, «hacia 1981»; the blue notebook, «hacia 1978–1980») are written as a year or an interval and noted for review.
- The gallery gains 101 pages, which its kind filter separates.
