# 0060. The canonical edition is imported from the editor's Word document

- **Status:** Accepted; refines [0057](0057-canonical-edition-import.md)
- **Date:** 2026-11-28
- **Requirements:** RF-21, RF-58, RF-59

## Context

On 2026-11-28 the editor, Oscar Jordán Arandia, sent the corrected canonical text as a Word document, "000 Sangre y Sueño 2027.docx". It replaces the PDF draft of [ADR 0057](0057-canonical-edition-import.md):
- every text is set in verses, so none stays provisional;
- the 1981 part has the 40 songs of the 1981 book, with their 1981 titles ("Nunca", "El camino de tu boca", "Compañera"…), in the order of the songs' audio folder;
- "Vacilando entre intuición y claridad", "Distancias" and "Patria" now have their text;
- "Encuentros" is no longer in it;
- the second part is "Sangre y sueño 1995", the 1995 edition, no longer 1994;
- the notes are Word footnotes, 158 of them.

## Decision

- **Read the Word file, not a PDF.** `scripts/lib/canonical.ts` reads the document's paragraphs, styles and footnotes. Parts start at "heading 1", texts at "heading 2". An empty paragraph separates stanzas. Right-aligned or parenthesised lines after the title are a dedication or epigraph. The PDF reader and pdf.js are removed.
- **Parts are found by their heading** in the manifest (`heading: Sangre y sueño 1981`) instead of page ranges. The second section becomes `cancionero-1995`.
- **Import from the texts before the PDF draft.** The songs return to their Tomo I state, then the import applies the Word document. This way the alternative titles carry the editor's sources ("Ediciones de 1995 y 2013"), not the draft's.
- **Texts the edition dropped are deleted** when listed under `removed` in the manifest. "Encuentros" is the only one, and only the draft's import had created it.
- **Indented verses keep their indentation** on the page.

## Consequences

- The songbook is final: 74 texts with their notes, none provisional.
- A new version of the document is imported the same way: replace the file, update the manifest if titles changed, and run `npx tsx scripts/import/canonical.ts --force`.
- The import needs the system's `unzip` to read the `.docx`.
