import { describe, expect, it } from 'vitest';
import { aRecording, aText, aWork, anArtwork, collections } from '../../../tests/support/builders';
import { artworksOverview, recordingsOverview, worksOverview } from './admin-overview';

describe('worksOverview', () => {
  it('lists works, sections and texts in their order, published or not (RF-66)', () => {
    const content = collections({
      works: [
        aWork('later', {
          order: 2,
          status: 'upcoming',
          sections: [{ id: 'only', title: 'Única', slug: 'unica', order: 1 }],
        }),
        aWork('book', {
          order: 1,
          sections: [
            { id: 'second', title: 'Segunda', slug: 'segunda', order: 2 },
            { id: 'first', title: 'Primera', slug: 'primera', order: 1 },
          ],
        }),
        aWork('empty', { order: 3 }),
      ],
      texts: [
        aText('b', { work: 'book', section: 'first', order: 20 }),
        aText('a', { work: 'book', section: 'first', order: 10 }),
        aText('c', { work: 'book', section: 'second', order: 10 }),
        aText('d', { work: 'later', section: 'only', order: 10 }),
      ],
    });

    expect(
      worksOverview(content).map((work) => ({
        id: work.id,
        published: work.published,
        sections: work.sections.map((section) => [
          section.title,
          section.texts.map((text) => text.id),
        ]),
      })),
    ).toEqual([
      {
        id: 'book',
        published: true,
        sections: [
          ['Primera', ['a', 'b']],
          ['Segunda', ['c']],
        ],
      },
      { id: 'later', published: false, sections: [['Única', ['d']]] },
    ]);
  });

  it('still lists a text whose section was removed, under the section id', () => {
    const content = collections({
      works: [aWork('book')],
      texts: [aText('lost', { work: 'book', section: 'gone' })],
    });

    expect(worksOverview(content)[0]?.sections.map((section) => section.title)).toEqual(['gone']);
  });
});

describe('artworksOverview and recordingsOverview', () => {
  it('sort by title and name the texts of each recording', () => {
    const content = collections({
      texts: [aText('song', { title: 'Cordillera Real' })],
      artworks: [anArtwork('z', { title: 'Zorro' }), anArtwork('a', { title: 'Árbol' })],
      recordings: [
        aRecording('r2', { title: 'Lunita', texts: [] }),
        aRecording('r1', { title: 'Cordillera', texts: ['song'] }),
      ],
    });

    expect(artworksOverview(content).map((artwork) => artwork.id)).toEqual(['a', 'z']);
    expect(
      recordingsOverview(content).map(({ recording, texts }) => [recording.id, texts]),
    ).toEqual([
      ['r1', ['Cordillera Real']],
      ['r2', []],
    ]);
  });
});
