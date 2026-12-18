# 0069. "Encuentros" is its own text, and text boxes are not text

- **Status:** Accepted; refines [0060](0060-canonical-edition-from-word.md)
- **Date:** 2026-12-17
- **Requirements:** RF-58, RF-76

## Context

[ADR 0060](0060-canonical-edition-from-word.md) said that "Encuentros" was no longer in the editor's Word document and deleted its text. It is there. The document writes its title as a bold paragraph instead of as "heading 2", so the import glued its four stanzas and its five notes to the end of "Nuestra Señora de La Paz". The 1981 book prints it as a poem of its own, on page 11, and on 2026-12-17 it was decided to give it its own page again.

The same import also put "280" and "265" between verses. They are the printed book's page numbers, in floating text boxes. Word keeps a text box inside the paragraph it is anchored to, with paragraphs of its own, so the reader of paragraphs took them as verses.

## Decision

- **A title the document sets in bold can start a text.** The manifest marks it with `plainTitle: true`; `splitDocx` then treats a paragraph with that text like a "heading 2". The document itself is the editor's and is not changed.
- **Text boxes are left out** before the document is split into paragraphs.
- "Encuentros" gets back its id, `encuentros`, and its own page. It is placed with `order: 85`, between "Nuestra Señora de La Paz" and the next text, so no other text changes.

## Consequences

- The 1981 part has the book's 41 texts.
- Running the import again gives the same result, but it would also renumber every `order` by 10 and rewrite fields edited in the panel since the last import (for example `provisional`). Check its dry run before using `--force`.
