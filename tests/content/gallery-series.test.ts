/**
 * The gallery outside Sangre y Sueño, checked on the real content: each series of drawings and
 * paintings is on the site in Marcelo's order, and none of the drawings that may not be his.
 */
import { describe, expect, it } from 'vitest';
import { loadContent } from '../support/load-content';

const content = loadContent('src/content');
const series = [...content.series].sort((a, b) => a.data.order - b.data.order);

/** Lower-case words without accents or punctuation, so verses compare as the poet wrote them. */
function words(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{Mn}/gu, '')
    .toLowerCase()
    .replace(/[^a-zñ]+/g, ' ')
    .trim();
}

/** A technique without the paper it is on and with its materials in any order. */
function techniqueKey(technique: string): string {
  return technique
    .replace(/ sobre papel$/, '')
    .split(/,? y /)
    .sort()
    .join(' y ');
}

/** Every run of five words, or the whole quote if it is shorter. */
function fiveWordRuns(quote: string): string[] {
  const list = quote.split(' ');
  if (list.length <= 5) {
    return [quote];
  }
  return list.slice(0, -4).map((_, start) => list.slice(start, start + 5).join(' '));
}

function picturesOf(title: string) {
  return content.artworks.filter((artwork) => artwork.data.series === title);
}

describe('the gallery outside Sangre y Sueño (RF-89)', () => {
  it('opens with the horses, in the order Marcelo kept his series', () => {
    expect(series.slice(0, 7).map((entry) => entry.data.title)).toEqual([
      'Caballos',
      'Rostros y manos',
      'Huamán Poma de Ayala',
      'Federico García Lorca',
      'Personajes de La Paz',
      'Los relatos poéticos de Diego Calahumana',
      'Dibujos para Sylvia',
    ]);
  });

  it('gives every series its pictures, each traced to its file on the disk', () => {
    const empty = series.filter((entry) => picturesOf(entry.data.title).length === 0);
    const untraced = content.artworks.filter(
      (artwork) => artwork.data.series !== undefined && artwork.data.sourceFile === undefined,
    );

    expect(empty.map((entry) => entry.id)).toEqual([]);
    expect(untraced.map((artwork) => artwork.id)).toEqual([]);
  });

  it('links a drawing of the art notebook only to a song with the verse or title it quotes', () => {
    const notebook = content.artworks.filter(
      (artwork) => artwork.data.series === 'Dibujos para Sylvia' && artwork.data.texts.length > 0,
    );
    const songs = new Map(
      content.texts.map((text) => [text.id, words(`${text.data.title} ${text.body}`)]),
    );
    const unfounded = notebook.filter((artwork) => {
      const quoted = words(artwork.data.inscription ?? '');
      const song = songs.get(artwork.data.texts[0] ?? '') ?? '';
      return !fiveWordRuns(quoted).some((run) => song.includes(run));
    });

    expect(notebook.length).toBeGreaterThan(70);
    expect(unfounded.map((artwork) => artwork.id)).toEqual([]);
  });

  it('names each technique once, so the filter does not split it in two', () => {
    const names = new Map<string, Set<string>>();
    for (const artwork of content.artworks) {
      const technique = artwork.data.technique;
      if (technique === undefined) {
        continue;
      }
      const key = techniqueKey(technique);
      names.set(key, (names.get(key) ?? new Set()).add(technique));
    }
    const split = [...names.values()].filter((set) => set.size > 1).map((set) => [...set].sort());

    expect(split).toEqual([]);
  });

  it('leaves out the folder with drawings by Camila', () => {
    const camila = content.artworks.filter((artwork) =>
      (artwork.data.sourceFile ?? '').includes('Algunos de Camila'),
    );

    expect(camila).toEqual([]);
  });
});
