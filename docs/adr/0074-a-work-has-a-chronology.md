# 0074. A work has a chronology: its events, in order, with what the archive keeps of each

- **Status:** Accepted
- **Date:** 2026-12-17
- **Requirements:** RF-88

## Context

The Foundation asked for every reference to the presentation of Sangre y Sueño in 1981, in a coherent order. The archive speaks of it in many places: posters, recordings of two recitals, an interview, a press cutting, a hand-written plan of a recital, cover sketches, the printed book and a summary of the year in Marcelo's agenda of 1982. Some events are dated to the hour; others are only named, or their date is deduced. The site had a biography timeline (RF-33), with a date and one sentence per event, but nothing to tell the story of one work with its materials and its doubts.

## Decision

- **A new collection, `events`** (`src/content/events/<id>.yml`, schema `workEventSchema`): the work, its place in the chronology (`order`), when it happened as precisely as the archive says (`when`, free text, since many dates are approximate), a title and a text, where the archive says so (`sources`), what is not sure (`doubt`), and the recordings, artworks, videos and texts it speaks of.
- **Events are told in `order`**, not sorted by date: «1981, sin día» cannot be placed by a date without inventing one.
- **`Catalog.chronicleOf(work)`** gives the events of a published work with their published materials. The integrity check reports events that point to missing entries.
- **The page `/<work>/cronologia/`** shows the events, each with its pictures, its recordings (playable), links to its texts and videos, its sources and, framed apart, its doubts. The work page links to it. No text of a work may take the URL `cronologia`.
- **The agenda of 1982 is cited, not shown:** it is a personal notebook with other people's phone numbers.
- **The Foundation edits the chronology in the admin**, «Cronología».

## Consequences

- Another work gets its chronology by adding events; nothing else changes.
- The four posters of 1981 were copied from the disk to the archive copy (`SYS-00-DOC-48` to `-51`) and added to its index.
