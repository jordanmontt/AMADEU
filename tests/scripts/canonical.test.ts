/**
 * The canonical edition import (ADR 0057, ADR 0060): how the editor's Word document becomes
 * texts with their stanzas and notes, and how the manifest applies them to the archive's
 * texts (RF-21, RF-58, RF-59).
 */
import { describe, expect, it } from 'vitest';
import {
  type CanonicalText,
  bodyAndNotes,
  docxFootnotes,
  docxParagraphs,
  isInVerses,
  splitDocx,
  styleNames,
} from '../../scripts/lib/canonical';
import {
  type ExistingText,
  type Manifest,
  planCanonical,
} from '../../scripts/lib/import-canonical';
import { textSchema } from '../../src/lib/content/schemas';

/** A paragraph of Word XML: a style id, an alignment, and runs of text, breaks and calls. */
function paragraph(
  runs: (string | { note: number } | { break: true })[],
  { style, align }: { style?: string; align?: string } = {},
): string {
  const properties = [
    style === undefined ? '' : `<w:pStyle w:val="${style}"/>`,
    align === undefined ? '' : `<w:jc w:val="${align}"/>`,
  ].join('');
  const content = runs
    .map((run) => {
      if (typeof run === 'object' && 'break' in run) {
        return '<w:r><w:br/></w:r>';
      }
      if (typeof run === 'string') {
        return `<w:r><w:t xml:space="preserve">${run}</w:t></w:r>`;
      }
      return `<w:r><w:footnoteReference w:id="${String(run.note)}"/></w:r>`;
    })
    .join('');
  return `<w:p><w:pPr>${properties}</w:pPr>${content}</w:p>`;
}

const STYLES =
  '<w:styles><w:style w:type="paragraph" w:styleId="Ttulo1"><w:name w:val="heading 1"/></w:style>' +
  '<w:style w:type="paragraph" w:styleId="Ttulo2"><w:name w:val="heading 2"/></w:style>' +
  '<w:style w:type="paragraph" w:styleId="TtuloTDC"><w:name w:val="TOC Heading"/></w:style></w:styles>';

const DOCUMENT = `<w:document><w:body>${[
  paragraph(['Introducción'], { style: 'Ttulo1' }),
  paragraph(['Sangre y sueño 1981'], { style: 'Ttulo1' }),
  paragraph(['Alcalde de la Canción', { note: 13 }], { style: 'Ttulo2' }),
  paragraph(['Para Guillermo Bedregal'], { align: 'right' }),
  paragraph(['El Gremio de los Juglares', { note: 14 }]),
  paragraph(['me ha nombrado Fundador']),
  paragraph([]),
  paragraph(['Me nombran solemnemente', { break: true }, '  Alcalde &amp; juglar']),
  paragraph(['Tabla de contenido'], { style: 'TtuloTDC' }),
  paragraph(['Esto no es un verso']),
].join('')}</w:body></w:document>`;

const FOOTNOTES =
  '<w:footnotes><w:footnote w:type="separator" w:id="-1"><w:p><w:r><w:t>—</w:t></w:r></w:p></w:footnote>' +
  '<w:footnote w:id="13"><w:p><w:r><w:footnoteRef/></w:r><w:r><w:t xml:space="preserve"> Primera de las canciones</w:t></w:r></w:p>' +
  '<w:p><w:r><w:t>en 1995.</w:t></w:r></w:p></w:footnote>' +
  '<w:footnote w:id="14"><w:p><w:r><w:t>Se eliminan las altibajas. Cfr. nota 13</w:t></w:r></w:p></w:footnote></w:footnotes>';

function book(): ReadonlyMap<string, readonly CanonicalText[]> {
  return splitDocx(docxParagraphs(DOCUMENT, styleNames(STYLES)), docxFootnotes(FOOTNOTES));
}

function firstText(): CanonicalText {
  const [text] = book().get('Sangre y sueño 1981') ?? [];
  if (text === undefined) {
    throw new Error('no text');
  }
  return text;
}

describe('splitDocx', () => {
  it('reads the parts, title, dedication, stanzas, note calls and notes (RF-58)', () => {
    const text = firstText();

    expect([...book().keys()]).toEqual(['Introducción', 'Sangre y sueño 1981']);
    expect(text.title).toBe('Alcalde de la Canción');
    expect(text.dedication).toBe('Para Guillermo Bedregal');
    expect(text.headerCalls).toEqual([13]);
    expect(text.stanzas).toEqual([
      ['El Gremio de los Juglares[^14]', 'me ha nombrado Fundador'],
      ['Me nombran solemnemente', '  Alcalde & juglar'],
    ]);
    expect(text.notes.get(13)).toBe('Primera de las canciones en 1995.');
  });

  it('ends a text at another heading, such as the table of contents', () => {
    expect(firstText().stanzas.flat()).not.toContain('Esto no es un verso');
  });
});

describe('Word layout that is not part of the text (RF-76)', () => {
  /** A page number in a floating text box, written twice as Word does (shape and VML fallback). */
  const pageNumberBox = (page: string): string => {
    const box = `<w:txbxContent><w:p><w:r><w:t>${page}</w:t></w:r></w:p></w:txbxContent>`;
    return (
      '<w:r><mc:AlternateContent><mc:Choice Requires="wps"><w:drawing><wps:txbx>' +
      box +
      '</wps:txbx></w:drawing></mc:Choice><mc:Fallback><w:pict><v:textbox>' +
      box +
      '</v:textbox></w:pict></mc:Fallback></mc:AlternateContent></w:r>'
    );
  };
  const boxed = (verse: string, page: string): string =>
    `<w:p>${pageNumberBox(page)}<w:r><w:t>${verse}</w:t></w:r></w:p>`;
  const bold = (title: string, note: number): string =>
    `<w:p><w:r><w:rPr><w:b/></w:rPr><w:t>${title}</w:t></w:r><w:r><w:footnoteReference w:id="${String(note)}"/></w:r></w:p>`;
  const document = `<w:document><w:body>${[
    paragraph(['Sangre y sueño 1981'], { style: 'Ttulo1' }),
    paragraph(['Nuestra Señora de La Paz'], { style: 'Ttulo2' }),
    boxed('Hoy vi dos aparapitas', '280'),
    paragraph(['trepando tus cuestas']),
    paragraph([]),
    bold('Encuentros', 10),
    paragraph(['Por la ciudad ardiente']),
  ].join('')}</w:body></w:document>`;
  const footnotes =
    '<w:footnotes><w:footnote w:id="10"><w:p><w:r><w:t>Manos del alba.</w:t></w:r></w:p></w:footnote></w:footnotes>';
  const part = (titles: ReadonlySet<string>): readonly CanonicalText[] =>
    splitDocx(docxParagraphs(document, styleNames(STYLES)), docxFootnotes(footnotes), titles).get(
      'Sangre y sueño 1981',
    ) ?? [];

  it('leaves out text boxes, such as the page numbers of the printed book', () => {
    const verses = part(new Set()).flatMap((text) => text.stanzas.flat());

    expect(verses).toContain('Hoy vi dos aparapitas');
    expect(verses.filter((verse) => /^\d+$/.test(verse.trim()))).toEqual([]);
  });

  it('starts a text at a title the document sets in bold instead of as a heading', () => {
    const texts = part(new Set(['Encuentros']));

    expect(texts.map((text) => text.title)).toEqual(['Nuestra Señora de La Paz', 'Encuentros']);
    expect(texts[1]?.headerCalls).toEqual([10]);
    expect(texts[1]?.stanzas).toEqual([['Por la ciudad ardiente']]);
    expect(texts[0]?.stanzas).toEqual([['Hoy vi dos aparapitas', 'trepando tus cuestas']]);
  });
});

describe('isInVerses', () => {
  const text = (verses: string[]): CanonicalText => ({
    title: 'T',
    headerCalls: [],
    dedication: null,
    stanzas: [verses],
    notes: new Map(),
  });

  it('tells verses from paragraphs of prose', () => {
    expect(isInVerses(text(['Hoy vi dos aparapitas', 'trepando tus cuestas[^3]']))).toBe(true);
    expect(isInVerses(text(['Pasó algo terrible. '.repeat(6)]))).toBe(false);
    expect(isInVerses(text([]))).toBe(false);
  });
});

describe('bodyAndNotes', () => {
  it('numbers the notes from 1 in reading order, cross-references included (RF-21)', () => {
    expect(bodyAndNotes(firstText())).toEqual({
      body: 'El Gremio de los Juglares[^2]\nme ha nombrado Fundador\n\nMe nombran solemnemente\n  Alcalde & juglar\n',
      notes:
        '[^1]: Primera de las canciones en 1995.\n\n' +
        '[^2]: Se eliminan las altibajas. Cfr. nota 1',
    });
  });
});

describe('planCanonical', () => {
  const manifest: Manifest = {
    work: 'sys',
    edition: { name: 'Edición conmemorativa', year: '2027' },
    replaces: ['cancionero'],
    sections: [
      {
        id: 'cancionero-1981',
        heading: 'Sangre y sueño 1981',
        texts: [
          {
            printed: 'Alcalde de la Canción',
            id: 'alcalde',
            altTitles: [{ title: 'Alcalde', source: 'Ediciones posteriores' }],
            review: 'Confirmar el título.',
          },
          { printed: 'Patria', id: 'patria-vieja' },
          { printed: 'Distancias', skip: 'solo el título' },
        ],
      },
    ],
  };
  const prose: CanonicalText = {
    title: 'Patria',
    headerCalls: [],
    dedication: null,
    stanzas: [
      [
        'Mi patria me está invadiendo con su magia impenetrable. Mi patria me está faltando como el aire, siempre.',
      ],
    ],
    notes: new Map(),
  };
  const titleOnly: CanonicalText = { ...prose, title: 'Distancias', stanzas: [] };
  const alcaldeText = firstText();
  const printed = new Map([['cancionero-1981', [alcaldeText, prose, titleOnly]]]);
  const existing = new Map<string, ExistingText>([
    [
      'alcalde',
      {
        data: {
          title: 'Alcalde de la canción',
          work: 'sys',
          section: 'cancionero',
          order: 10,
          kind: 'song',
          edition: { name: 'Tomo I', year: '2012' },
          provisional: true,
          rights: 'cleared',
        },
        body: 'Tomo I\n',
      },
    ],
    [
      'patria-vieja',
      {
        data: {
          title: 'Mi patria',
          work: 'sys',
          section: 'cancionero',
          order: 20,
          kind: 'song',
          edition: { name: 'Tomo I', year: '2012' },
          provisional: true,
          rights: 'cleared',
        },
        body: 'Mi patria\nme está invadiendo\n',
      },
    ],
  ]);

  it('replaces a text set in verses with the canonical one, keeping what the edition does not decide (RF-58)', () => {
    const [alcaldeEntry] = planCanonical(manifest, printed, existing).texts;

    expect(alcaldeEntry?.change).toBe('replaced');
    expect(alcaldeEntry?.data).toMatchObject({
      title: 'Alcalde de la Canción',
      altTitles: [{ title: 'Alcalde', source: 'Ediciones posteriores' }],
      section: 'cancionero-1981',
      order: 10,
      dedication: 'Para Guillermo Bedregal',
      edition: { name: 'Edición conmemorativa', year: '2027' },
      provisional: false,
      review: 'Confirmar el título.',
    });
    expect(alcaldeEntry?.body).toContain('[^2]');
    expect(textSchema.safeParse(alcaldeEntry?.data).success).toBe(true);
  });

  it('keeps the earlier verses of a text the edition sets as prose, and its earlier title as an alternative', () => {
    const [, patria] = planCanonical(manifest, printed, existing).texts;

    expect(patria?.change).toBe('reordered');
    expect(patria?.body).toBe('Mi patria\nme está invadiendo\n');
    expect(patria?.data).toMatchObject({
      title: 'Patria',
      altTitles: [{ title: 'Mi patria', source: 'Tomo I, 2012' }],
      section: 'cancionero-1981',
      order: 20,
      provisional: true,
    });
  });

  it('reports the texts it cannot import yet', () => {
    expect(planCanonical(manifest, printed, existing).skipped).toEqual([
      { printed: 'Distancias', reason: 'solo el título' },
    ]);
  });

  it('refuses a manifest that does not match the PDF, or that leaves a text out', () => {
    const renamed = new Map([['cancionero-1981', [prose, alcaldeText, titleOnly]]]);
    const extra = new Map<string, ExistingText>([
      ...existing,
      ['huerfano', { data: { work: 'sys', section: 'cancionero' }, body: '' }],
    ]);

    expect(() => planCanonical(manifest, renamed, existing)).toThrow(/prints «Patria»/);
    expect(() => planCanonical(manifest, printed, extra)).toThrow(/does not place: huerfano/);
  });

  it('creates a text the archive does not have yet, cleared and not provisional', () => {
    const [section] = manifest.sections;
    if (section === undefined) {
      throw new Error('no section');
    }
    const onlyNew: Manifest = {
      ...manifest,
      sections: [{ ...section, texts: [{ printed: 'Alcalde de la Canción', id: 'nuevo' }] }],
    };
    const [created] = planCanonical(
      onlyNew,
      new Map([['cancionero-1981', [alcaldeText]]]),
      new Map(),
    ).texts;

    expect(created?.change).toBe('created');
    expect(created?.data).toMatchObject({
      kind: 'song',
      rights: 'cleared',
      provisional: false,
      work: 'sys',
    });
    expect(textSchema.safeParse(created?.data).success).toBe(true);
  });
});
