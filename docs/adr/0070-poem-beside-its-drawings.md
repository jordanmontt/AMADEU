# 0070. A text page shows the whole poem beside its drawings

- **Status:** Accepted
- **Date:** 2026-12-17
- **Requirements:** RF-16, RF-19, RF-77, RF-78

## Context

The disk inventory of December 2026 found up to ten drawings for a single song, most of them with a verse written by hand. The text page showed the verses in one column and the drawings in a narrow side column, mixed with the printed page and the record. Two mock-ups were made outside the site. The first one split the poem into stanzas, each beside its drawings; it was hard to read the poem as a whole. On 2026-12-17 the second form ("B") was chosen: the whole poem on the left, in view while the drawings scroll on the right.

## Decision

- **Recordings first, then the poem beside its drawings,** then the notes, the printed page and the record.
- **The poem stays in view only when it fits.** A small script (`src/components/poem-beside-drawings.ts`) marks the poem's column when its height fits the screen above the player; CSS then makes it sticky. A longer poem scrolls with the page, so no verse is ever out of reach. CSS alone cannot know whether an element fits the screen.
- **On a phone** the poem comes first and the drawings after it; nothing is sticky.
- **Calls at the top** link to each kind of material the text has, with how many pieces (`src/lib/page-calls.ts`). Kinds without pieces have no call.

## Consequences

- A text with many drawings reads like the mock-up; one without drawings shows the poem alone.
- New kinds of material (scores, songbook pages) get a call by adding them to `pageCalls`.
