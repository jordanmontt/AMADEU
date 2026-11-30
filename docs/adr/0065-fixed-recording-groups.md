# 0065. Recordings are listed in a fixed list of groups

- **Status:** Accepted
- **Date:** 2026-11-30
- **Requirements:** RF-24

## Context

A recording's `collection` was free text ("Grabación casera de Sangre y Sueño, voz y guitarra", "Recitales", "Poesía sonora"…), and Escuchar showed one group per distinct value, ordered by the oldest recording. On 30 November 2026 Rafo asked for the music in a given order: *Sangre y Sueño* (1984), Recital 1, Recital 2, *Sangre y Sueño* (1995–1996), Grabación casera 1, Grabación casera 2 (solo guitarra). The Foundation asked for categories instead of free text in the panel.

All 69 song recordings were labelled home recordings. Measuring them (noise floor, loudness range, treble, digital silence at the edges; 2026-11-30) split them into 12 clean, edited studio recordings and 57 tape transfers. The developer confirmed it by ear: the studio ones are *Sangre y Sueño* (1995–1996).

## Decision

- `collection` takes one of a fixed list, `RECORDING_GROUPS` in `src/lib/content/schemas.ts`: Rafo's six music groups, then Lecturas and Entrevistas. Escuchar shows the groups in that order, and recordings without a group last ("Otras grabaciones").
- The panel's field is a select with the same values (checked by the admin configuration test), labelled "Grupo en Escuchar".
- The 12 studio recordings are dated 1995/1996; the home recordings keep 1993/1995. The two guitar-only recordings are Grabación casera 2. The Goethe-Institut recital is Recital 1 and the Alianza Francesa one Recital 2, as their source files and the inventory say.

## Consequences

- A typo in the panel cannot create a new group, and the order does not depend on dates.
- A new group needs a code change: the list in the schema and the panel's options.
- Recording ids keep their old `-casera` suffix even when the recording is from the studio: ids are file names and permanent.
- The import data (`scripts/import/data/recordings.yml`) still has the old free-text values; the importer is not run again.
