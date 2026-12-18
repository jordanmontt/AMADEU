/**
 * Splits the canonical edition of *Sangre y Sueño*, a Word document, into texts with their
 * footnotes (ADR 0057, ADR 0060).
 *
 * Structure of "000 Sangre y Sueño 2027.docx":
 * - each part of the book starts with a "heading 1" paragraph ("Sangre y sueño 1981");
 * - each text starts with a "heading 2" paragraph, its title;
 * - each verse is a paragraph (or a line break inside one); an empty paragraph separates
 *   stanzas;
 * - paragraphs right after the title that are aligned right or centred, or in parentheses,
 *   are a dedication or an epigraph;
 * - notes are Word footnotes, numbered in order; a call is written here as `[^n]`;
 * - text boxes (the printed book's page numbers) are page layout, not text.
 *
 * Word's XML is read with regular expressions: the import only needs paragraphs, their style
 * and alignment, text, line breaks and footnote references, and fails loudly (the manifest
 * check) if the document has another shape.
 */

/** A paragraph of the document: its style name, whether it is aligned off the left margin. */
export interface DocxParagraph {
  readonly style: string;
  readonly aligned: boolean;
  /** Its text, with line breaks as `\n` and footnote calls as `[^n]`. */
  readonly text: string;
}

export interface CanonicalText {
  /** The title as written, without its note calls. */
  readonly title: string;
  /** Notes called from the title or from the dedication, which have no verse to point from. */
  readonly headerCalls: readonly number[];
  readonly dedication: string | null;
  /** Verses with their note calls, `[^n]`, numbered as in the whole book. */
  readonly stanzas: readonly (readonly string[])[];
  /** The text of each note this text calls, by its number in the whole book. */
  readonly notes: ReadonlyMap<number, string>;
}

/** The texts of each part of the book, by the part's heading. */
export type CanonicalBook = ReadonlyMap<string, readonly CanonicalText[]>;

/** A verse is never longer than this; a longer line is prose (a paragraph). */
export const LONGEST_VERSE = 90;

const CALL = /\[\^(\d+)\]/g;

/** The numbers of the notes a piece of text calls, in reading order. */
export function callsIn(text: string): number[] {
  return [...text.matchAll(CALL)].map((match) => Number(match[1]));
}

function withoutCalls(text: string): string {
  return text.replace(CALL, '').trim();
}

function decodeXml(text: string): string {
  return text
    .replace(/&#x([0-9a-f]+);/gi, (_, hex: string) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec: string) => String.fromCodePoint(parseInt(dec, 10)))
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
}

/** The text of a run of Word XML: text, line breaks, tabs and footnote calls, in order. */
function runText(xml: string): string {
  const pieces = xml.matchAll(
    /<w:t(?:\s[^>]*)?>([^<]*)<\/w:t>|<w:br\/>|<w:tab\/>|<w:footnoteReference w:id="(\d+)"\/>/g,
  );
  return [...pieces]
    .map(([piece, text, note]) => {
      if (note !== undefined) {
        return `[^${note}]`;
      }
      if (piece === '<w:br/>') {
        return '\n';
      }
      if (piece === '<w:tab/>') {
        return ' ';
      }
      return decodeXml(text ?? '');
    })
    .join('');
}

/** Style ids mapped to their names ("Ttulo2" → "heading 2"), from `word/styles.xml`. */
export function styleNames(stylesXml: string): Map<string, string> {
  return new Map(
    [
      ...stylesXml.matchAll(/<w:style\b[^>]*w:styleId="([^"]+)"[^>]*>\s*<w:name w:val="([^"]+)"/g),
    ].map(([, id = '', name = '']) => [id, name]),
  );
}

/**
 * A floating text box, such as a page number. Its paragraphs sit inside the paragraph that
 * anchors it, so they are removed before the paragraphs are split.
 */
const TEXT_BOX = /<w:txbxContent>[\s\S]*?<\/w:txbxContent>/g;

/** The paragraphs of `word/document.xml`, in order, without text boxes. */
export function docxParagraphs(
  documentXml: string,
  styles: ReadonlyMap<string, string>,
): DocxParagraph[] {
  const body = documentXml.slice(documentXml.indexOf('<w:body>')).replace(TEXT_BOX, '');
  return [...body.matchAll(/<w:p\b[^>]*?(?:\/>|>([\s\S]*?)<\/w:p>)/g)].map(([, xml = '']) => {
    const properties = /<w:pPr>([\s\S]*?)<\/w:pPr>/.exec(xml)?.[1] ?? '';
    const styleId = /<w:pStyle w:val="([^"]+)"/.exec(properties)?.[1] ?? '';
    const alignment = /<w:jc w:val="([^"]+)"/.exec(properties)?.[1];
    return {
      style: styles.get(styleId) ?? styleId,
      aligned: alignment === 'right' || alignment === 'center',
      text: runText(xml.replace(/<w:pPr>[\s\S]*?<\/w:pPr>/, '')),
    };
  });
}

/** The footnotes of `word/footnotes.xml`, by number; Word's separators are left out. */
export function docxFootnotes(footnotesXml: string): Map<number, string> {
  return new Map(
    [...footnotesXml.matchAll(/<w:footnote\b([^>]*)>([\s\S]*?)<\/w:footnote>/g)]
      .filter(([, attributes = '']) => !attributes.includes('w:type='))
      .map(([, attributes = '', xml = '']) => [
        Number(/w:id="(\d+)"/.exec(attributes)?.[1]),
        [...xml.matchAll(/<w:p\b[\s\S]*?<\/w:p>/g)]
          .map(([paragraphXml]) => runText(paragraphXml))
          .join(' ')
          .replace(/\s+/g, ' ')
          .trim(),
      ]),
  );
}

interface Draft {
  title: string;
  headerCalls: number[];
  dedication: string[];
  stanzas: string[][];
  /** Still reading the lines between the title and the first verse. */
  inHeader: boolean;
  /** The last paragraph was empty, so the next verse starts a stanza. */
  afterBreak: boolean;
}

/**
 * Splits the paragraphs into the book's parts ("heading 1") and texts ("heading 2"). Other
 * headings, such as the table of contents, end the current text. `plainTitles` are titles the
 * document sets as ordinary paragraphs (in bold) instead of as "heading 2"; they start a text
 * too.
 */
export function splitDocx(
  paragraphs: readonly DocxParagraph[],
  notes: ReadonlyMap<number, string>,
  plainTitles: ReadonlySet<string> = new Set(),
): CanonicalBook {
  const parts = new Map<string, Draft[]>();
  let part: Draft[] | undefined;
  let draft: Draft | undefined;
  for (const paragraph of paragraphs) {
    const text = paragraph.text.trim();
    if (paragraph.style === 'heading 1') {
      part = [];
      parts.set(withoutCalls(text), part);
      draft = undefined;
      continue;
    }
    if (paragraph.style === 'heading 2' || plainTitles.has(withoutCalls(text))) {
      draft = {
        title: withoutCalls(text),
        headerCalls: callsIn(text),
        dedication: [],
        stanzas: [],
        inHeader: true,
        afterBreak: true,
      };
      part?.push(draft);
      continue;
    }
    const style = paragraph.style.toLowerCase();
    if (style.startsWith('heading') || style.startsWith('toc')) {
      draft = undefined;
      continue;
    }
    if (draft === undefined) {
      continue;
    }
    if (text === '') {
      draft.afterBreak = true;
      continue;
    }
    if (draft.inHeader && (paragraph.aligned || text.startsWith('('))) {
      draft.dedication.push(withoutCalls(text));
      draft.headerCalls.push(...callsIn(text));
      continue;
    }
    draft.inHeader = false;
    const verses = paragraph.text
      .split('\n')
      .map((verse) => verse.trimEnd())
      .filter((verse) => verse.trim() !== '');
    if (draft.afterBreak || draft.stanzas.length === 0) {
      draft.stanzas.push([]);
    }
    draft.stanzas.at(-1)?.push(...verses);
    draft.afterBreak = false;
  }
  return new Map(
    [...parts].map(([heading, drafts]) => [
      heading,
      drafts.map((each) => {
        const calls = [...each.headerCalls, ...each.stanzas.flat().flatMap(callsIn)];
        return {
          title: each.title,
          headerCalls: each.headerCalls,
          dedication: each.dedication.length === 0 ? null : each.dedication.join(' '),
          stanzas: each.stanzas.filter((stanza) => stanza.length > 0),
          notes: new Map(calls.map((number) => [number, notes.get(number) ?? ''])),
        };
      }),
    ]),
  );
}

/** Whether the text is set in verses; a paragraph of prose has lines longer than any verse. */
export function isInVerses(text: CanonicalText): boolean {
  const verses = text.stanzas.flat();
  return verses.length > 0 && verses.every((verse) => withoutCalls(verse).length <= LONGEST_VERSE);
}

/**
 * The body and notes of a text for its Markdown file: notes renumbered from 1 in the order
 * the text calls them (title and dedication first), cross-references inside the notes
 * ("Cfr. nota 21") renumbered too. Notes called only from the title or the dedication keep
 * their number but no verse points to them.
 */
export function bodyAndNotes(text: CanonicalText): { body: string; notes: string | undefined } {
  const order = [...new Set([...text.headerCalls, ...text.stanzas.flat().flatMap(callsIn)])];
  const local = new Map(order.map((number, index) => [number, index + 1]));
  const renumber = (value: string): string =>
    value.replace(CALL, (call, number: string) => {
      const mapped = local.get(Number(number));
      return mapped === undefined ? call : `[^${String(mapped)}]`;
    });
  const body = `${text.stanzas.map((stanza) => stanza.map(renumber).join('\n')).join('\n\n')}\n`;
  const notes = order.map((number) => {
    const note = (text.notes.get(number) ?? '').replace(
      /nota (\d+)/gi,
      (reference, cited: string) => {
        const mapped = local.get(Number(cited));
        return mapped === undefined ? reference : reference.replace(cited, String(mapped));
      },
    );
    return `[^${String(local.get(number))}]: ${note}`;
  });
  return { body, notes: notes.length === 0 ? undefined : notes.join('\n\n') };
}
