# 0066. A song shows every version at the same level

- **Status:** Accepted; replaces the main recording of RF-17 and the `primaryRecording` field of the content model
- **Date:** 2026-11-30
- **Requirements:** RF-14, RF-17

## Context

A text could name a main recording (`primaryRecording`). The text page showed it first, marked "Versión principal", above the other versions, and "listen to the whole work" played it. Without a choice, the oldest recording was the main one.

On 30 November 2026 the Foundation asked that every song with a version on the 1984 disc and a home version show all of them on its page ("No hay una versión principal"). With the disc added, the versions of a song can come from five groups.

## Decision

- A text page lists every published recording of the text, at the same level, in the order of the Escuchar groups (ADR 0065), then by date: the 1984 disc, the recitals, the 1995–1996 studio recordings, the home recordings.
- "Listen to the whole work" plays the first version of each text in that order, which is the best recorded one.
- The `primaryRecording` field leaves the schema, the panel, the integrity check, the importers and the six texts that had one.

## Consequences

- Editors no longer choose a version; the order follows the groups, and a new group's place is set once in `RECORDING_GROUPS`.
- The home page's showcase and the work's queue play the disc version when there is one.
