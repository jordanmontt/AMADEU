/**
 * The printed book of 1981, checked on the real content: each poem of its part shows, as its
 * original page, the scan of the book's pages where it is printed.
 */
import { describe, expect, it } from 'vitest';
import { loadContent } from '../support/load-content';

const content = loadContent('src/content');
const texts1981 = content.texts.filter((text) => text.data.section === 'cancionero-1981');
const BOOK_PAGE = /^SYS-\d{2}-LIB-\d{2}\.tif$/;

function bookPagesOf(facsimile: readonly string[]) {
  return content.artworks.filter(
    (artwork) =>
      facsimile.includes(artwork.id) &&
      artwork.data.kind === 'document' &&
      BOOK_PAGE.test(artwork.data.sourceFile ?? ''),
  );
}

describe('the pages of the 1981 book (RF-83)', () => {
  it('shows each poem of 1981 with the page of the book where it is printed', () => {
    const withoutPage = texts1981
      .filter((text) => bookPagesOf(text.data.facsimile).length === 0)
      .map((text) => text.id);

    expect(withoutPage).toEqual([]);
  });

  it('shows Alcalde de la Canción with pages 6 and 7', () => {
    const alcalde = texts1981.find((text) => text.id === 'alcalde-de-la-cancion');

    expect(alcalde?.data.facsimile[0]).toBe('libro-1981-paginas-6-y-7');
  });

  it('keeps the cover, title page, index and back cover of the book', () => {
    const covers = ['tapa', 'portada', 'indice', 'contratapa'].map(
      (part) => content.artworks.find((artwork) => artwork.id === `libro-1981-${part}`)?.data.kind,
    );

    expect(covers).toEqual(['document', 'document', 'document', 'document']);
  });
});
