import { describe, expect, it } from 'vitest';
import {
  aPerson,
  aRecording,
  aText,
  aVideo,
  aWork,
  anArtwork,
  anEvent,
  aSeries,
  collections,
} from '../../tests/support/builders';
import { Catalog } from './catalog';

const ids = (entries: readonly { id: string }[]): string[] => entries.map((entry) => entry.id);

const sangreYSueno = aWork('sys', {
  slug: 'sangre-y-sueno',
  sections: [
    { id: 'songs', title: 'Cancionero', slug: 'cancionero', order: 2 },
    { id: 'tales', title: 'Relatos poéticos', slug: 'relatos-poeticos', order: 1 },
  ],
});

describe('Catalog', () => {
  describe('works', () => {
    it('lists works in editorial order, then by title', () => {
      const catalog = Catalog.published(
        collections({
          works: [
            aWork('b', { order: 2 }),
            aWork('a2', { order: 1, title: 'Zafiro' }),
            aWork('a1', { order: 1, title: 'Álamo' }),
          ],
        }),
      );

      expect(ids(catalog.works())).toEqual(['a1', 'a2', 'b']);
    });

    it('separates works with a page from upcoming ones', () => {
      const catalog = Catalog.published(
        collections({ works: [aWork('live'), aWork('soon', { status: 'upcoming', order: 2 })] }),
      );

      expect(ids(catalog.publishedWorks())).toEqual(['live']);
      expect(ids(catalog.upcomingWorks())).toEqual(['soon']);
    });
  });

  describe('gallery', () => {
    it('shows the pictures of each work first, then each series in its order, then the rest (RF-89)', () => {
      const catalog = Catalog.published(
        collections({
          works: [sangreYSueno],
          texts: [aText('alcalde', { work: 'sys', section: 'songs', facsimile: ['page'] })],
          artworks: [
            anArtwork('photo'),
            anArtwork('horse-2', { series: 'Caballos', sourceFile: 'Caballos/2.tif' }),
            anArtwork('lorca', { series: 'García Lorca' }),
            anArtwork('drawing', { texts: ['alcalde'] }),
            anArtwork('horse-10', { series: 'Caballos', sourceFile: 'Caballos/10.tif' }),
            anArtwork('page', { kind: 'document' }),
            anArtwork('poster', { kind: 'poster' }),
          ],
          series: [
            aSeries('lorca', { title: 'García Lorca', order: 2 }),
            aSeries('horses', { title: 'Caballos', order: 1, description: 'Caballos libres.' }),
          ],
          events: [anEvent('recital', { work: 'sys', artworks: ['poster'] })],
        }),
      );

      const groups = catalog.galleryGroups();

      expect(groups.map((group) => group.title)).toEqual([
        'Work sys',
        'Caballos',
        'García Lorca',
        undefined,
      ]);
      expect(groups.map((group) => ids(group.artworks))).toEqual([
        ['drawing', 'page', 'poster'],
        ['horse-2', 'horse-10'],
        ['lorca'],
        ['photo'],
      ]);
      expect(groups[1]?.description).toBe('Caballos libres.');
    });
  });

  describe('chronology of a work', () => {
    it('tells the events of a work in their order, each with its published materials (RF-88)', () => {
      const catalog = Catalog.published(
        collections({
          works: [sangreYSueno, aWork('other', { order: 2 })],
          texts: [aText('alcalde', { work: 'sys', section: 'songs' })],
          recordings: [aRecording('recital'), aRecording('hidden', { rights: 'pending' })],
          artworks: [anArtwork('poster', { kind: 'poster' })],
          videos: [aVideo('presentation')],
          events: [
            anEvent('later', { work: 'sys', order: 2, videos: ['presentation'] }),
            anEvent('elsewhere', { work: 'other', order: 1 }),
            anEvent('first', {
              work: 'sys',
              order: 1,
              recordings: ['recital', 'hidden'],
              artworks: ['poster'],
              texts: ['alcalde'],
            }),
          ],
        }),
      );

      const chronicle = catalog.chronicleOf(sangreYSueno);

      expect(chronicle.map(({ event }) => event.id)).toEqual(['first', 'later']);
      expect(ids(chronicle[0]?.recordings ?? [])).toEqual(['recital']);
      expect(ids(chronicle[0]?.artworks ?? [])).toEqual(['poster']);
      expect(ids(chronicle[0]?.texts ?? [])).toEqual(['alcalde']);
      expect(ids(chronicle[1]?.videos ?? [])).toEqual(['presentation']);
    });
  });

  describe('texts of a work', () => {
    const catalog = Catalog.published(
      collections({
        works: [sangreYSueno],
        texts: [
          aText('song-b', { work: 'sys', section: 'songs', order: 2 }),
          aText('song-a', { work: 'sys', section: 'songs', order: 1 }),
          aText('tale', { work: 'sys', section: 'tales', order: 1 }),
          aText('hidden', { work: 'sys', section: 'songs', order: 0, rights: 'pending' }),
        ],
      }),
    );

    it('orders sections by their explicit order, not alphabetically (RF-05)', () => {
      expect(catalog.sectionsOf(sangreYSueno).map((section) => section.id)).toEqual([
        'tales',
        'songs',
      ]);
    });

    it('lists published texts section by section, each in its explicit order', () => {
      expect(ids(catalog.textsOf(sangreYSueno))).toEqual(['tale', 'song-a', 'song-b']);
    });

    it('finds the work of a text', () => {
      const [text] = catalog.textsOf(sangreYSueno);

      expect(text && catalog.workOf(text).id).toBe('sys');
    });

    it('refuses to answer the work of a text whose work is not in the catalog', () => {
      const orphanCatalog = new Catalog(
        collections({ texts: [aText('orphan', { work: 'gone' })] }),
      );
      const orphan = aText('orphan', { work: 'gone' });

      expect(() => orphanCatalog.workOf(orphan)).toThrow(/missing/);
    });
  });

  describe('recording versions of a text', () => {
    const song = aText('cordillera-real', { work: 'sys', section: 'songs' });

    it("includes Marcelo's readings of a poem among its versions (RF-23)", () => {
      const poem = aText('romance', { work: 'sys', section: 'tales', kind: 'poem' });
      const catalog = Catalog.published(
        collections({
          works: [sangreYSueno],
          texts: [poem],
          recordings: [aRecording('lectura', { kind: 'reading', texts: ['romance'] })],
        }),
      );

      expect(ids(catalog.recordingVersions(poem))).toEqual(['lectura']);
    });

    it('has no versions for a song without recordings (RF-18)', () => {
      const catalog = Catalog.published(collections({ works: [sangreYSueno], texts: [song] }));

      expect(catalog.recordingVersions(song)).toEqual([]);
    });

    it('lists every version, none above the others, in the order of the groups (RF-17)', () => {
      const catalog = Catalog.published(
        collections({
          works: [sangreYSueno],
          texts: [song],
          recordings: [
            aRecording('home', { texts: ['cordillera-real'], collection: 'Grabación casera 1' }),
            aRecording('loose', { texts: ['cordillera-real'], date: '1990' }),
            aRecording('studio', {
              texts: ['cordillera-real'],
              collection: 'Sangre y Sueño (1995–1996)',
            }),
            aRecording('disc', { texts: ['cordillera-real'], collection: 'Sangre y Sueño (1984)' }),
            aRecording('recital', { texts: ['cordillera-real'], collection: 'Recital 1' }),
            aRecording('pending', { texts: ['cordillera-real'], rights: 'pending' }),
            aRecording('other-song', { texts: ['luna-andina'] }),
          ],
        }),
      );

      expect(ids(catalog.recordingVersions(song))).toEqual([
        'disc',
        'recital',
        'studio',
        'home',
        'loose',
      ]);
    });
  });

  describe('credits of a recording (RF-17)', () => {
    it("names each credited person with their role, in the recording's order", () => {
      const recording = aRecording('lp', {
        credits: [
          { person: 'ana', role: 'dirección musical' },
          { person: 'luis', role: 'grabación' },
        ],
      });
      const catalog = Catalog.published(
        collections({
          recordings: [recording],
          people: [aPerson('luis', { name: 'Luis Rojas' }), aPerson('ana', { name: 'Ana Pérez' })],
        }),
      );

      expect(catalog.creditsOf(recording)).toEqual([
        { role: 'dirección musical', name: 'Ana Pérez' },
        { role: 'grabación', name: 'Luis Rojas' },
      ]);
    });

    it('refuses to name a credited person who is missing', () => {
      const recording = aRecording('lp', { credits: [{ person: 'nadie', role: 'voz' }] });
      const catalog = Catalog.published(collections({ recordings: [recording] }));

      expect(() => catalog.creditsOf(recording)).toThrow(/credits person "nadie"/);
    });
  });

  describe('artwork', () => {
    it('finds a published artwork by its id, and nothing for an unpublished one', () => {
      const catalog = Catalog.published(
        collections({
          artworks: [anArtwork('cuadro-2'), anArtwork('oculto', { rights: 'pending' })],
        }),
      );

      expect(catalog.artwork('cuadro-2')?.id).toBe('cuadro-2');
      expect(catalog.artwork('oculto')).toBeUndefined();
    });
  });

  describe('photographs (RF-34)', () => {
    it('gives the published photos and posters for the biography, oldest first', () => {
      const catalog = Catalog.published(
        collections({
          artworks: [
            anArtwork('afiche', { kind: 'poster', date: '2018' }),
            anArtwork('microfono', { kind: 'photo', date: '1985' }),
            anArtwork('sin-autorizar', { kind: 'photo', rights: 'pending' }),
            anArtwork('dibujo', { kind: 'drawing' }),
          ],
        }),
      );

      expect(ids(catalog.photographs())).toEqual(['microfono', 'afiche']);
    });
  });

  describe('playlist of a work (RF-14)', () => {
    it('plays the first version of each text that has one, in editorial order', () => {
      const catalog = Catalog.published(
        collections({
          works: [sangreYSueno],
          texts: [
            aText('song-2', { work: 'sys', section: 'songs', order: 2 }),
            aText('song-1', { work: 'sys', section: 'songs', order: 1 }),
            aText('silent', { work: 'sys', section: 'songs', order: 3 }),
            aText('tale', { work: 'sys', section: 'tales', order: 1 }),
          ],
          recordings: [
            aRecording('home', { texts: ['song-1'], collection: 'Grabación casera 1' }),
            aRecording('disc', { texts: ['song-1'], collection: 'Sangre y Sueño (1984)' }),
            aRecording('song-2-home', { texts: ['song-2'] }),
            aRecording('tale-reading', { texts: ['tale'] }),
          ],
        }),
      );

      const playlist = catalog.playlistOf(sangreYSueno);

      expect(playlist.map((item) => [item.text.id, item.recording.id])).toEqual([
        ['tale', 'tale-reading'],
        ['song-1', 'disc'],
        ['song-2', 'song-2-home'],
      ]);
    });
  });

  describe('artworks', () => {
    const song = aText('alcalde', {
      work: 'sys',
      section: 'songs',
      facsimile: ['p2', 'p1', 'gone'],
    });
    const catalog = Catalog.published(
      collections({
        works: [sangreYSueno],
        texts: [song],
        artworks: [
          anArtwork('final', { texts: ['alcalde'], date: '1990' }),
          anArtwork('sketch', { texts: ['alcalde'], date: '1985' }),
          anArtwork('unrelated'),
          anArtwork('sheet-8', { title: 'Tengo miedo (hoja)' }),
          anArtwork('panel-b', { sheet: 'sheet-8', title: 'B' }),
          anArtwork('panel-a', { sheet: 'sheet-8', title: 'A' }),
          anArtwork('p1'),
          anArtwork('p2'),
        ],
      }),
    );

    it('finds the illustrations of a text, oldest first', () => {
      expect(ids(catalog.illustrationsOf(song))).toEqual(['sketch', 'final']);
    });

    it('keeps the scores of a text apart from its drawings, in the order of the archive (RF-84)', () => {
      const withScores = Catalog.published(
        collections({
          works: [sangreYSueno],
          texts: [song],
          artworks: [
            anArtwork('page-2', {
              kind: 'score',
              texts: ['alcalde'],
              sourceFile: 'SYS-04-PAR-02.tif',
            }),
            anArtwork('drawing', { texts: ['alcalde'] }),
            anArtwork('page-1', {
              kind: 'score',
              texts: ['alcalde'],
              sourceFile: 'SYS-04-PAR-01.tif',
            }),
            anArtwork('other-song', { kind: 'score', texts: ['other'] }),
          ],
        }),
      );

      expect(ids(withScores.scoresOf(song))).toEqual(['page-1', 'page-2']);
      expect(ids(withScores.illustrationsOf(song))).toEqual(['drawing']);
    });

    it('keeps the songbook and manuscript pages of a text apart, oldest first (RF-86)', () => {
      const withPages = Catalog.published(
        collections({
          works: [sangreYSueno],
          texts: [song],
          artworks: [
            anArtwork('loose-sheet', { kind: 'manuscript', texts: ['alcalde'] }),
            anArtwork('songbook-1981', { kind: 'manuscript', texts: ['alcalde'], date: '1981' }),
            anArtwork('drawing', { texts: ['alcalde'] }),
            anArtwork('notebook', { kind: 'manuscript', texts: ['alcalde'], date: '1978/1980' }),
            anArtwork('score', { kind: 'score', texts: ['alcalde'] }),
          ],
        }),
      );

      expect(ids(withPages.manuscriptsOf(song))).toEqual([
        'notebook',
        'songbook-1981',
        'loose-sheet',
      ]);
      expect(ids(withPages.illustrationsOf(song))).toEqual(['drawing']);
    });

    it('shows each sheet followed by its panels, in the order of the archive (RF-79)', () => {
      const storyboard = Catalog.published(
        collections({
          works: [sangreYSueno],
          texts: [song],
          artworks: [
            anArtwork('panel-b', {
              texts: ['alcalde'],
              sheet: 'sheet',
              title: 'A panel',
              sourceFile: 'SYS-04-DIB-07.tif',
            }),
            anArtwork('other', { texts: ['alcalde'], title: 'B', sourceFile: 'SYS-04-DIB-01.tif' }),
            anArtwork('untraced', { texts: ['alcalde'], title: 'A' }),
            anArtwork('sheet', { texts: ['alcalde'], title: 'Z', sourceFile: 'SYS-04-DIB-05.tif' }),
            anArtwork('panel-a', {
              texts: ['alcalde'],
              sheet: 'sheet',
              title: 'Z panel',
              sourceFile: 'SYS-04-DIB-06.tif',
            }),
          ],
        }),
      );

      expect(ids(storyboard.illustrationsOf(song))).toEqual([
        'other',
        'sheet',
        'panel-a',
        'panel-b',
        'untraced',
      ]);
    });

    it('keeps the facsimile pages in the order listed on the text, skipping unpublished ones', () => {
      expect(ids(catalog.facsimileOf(song))).toEqual(['p2', 'p1']);
    });

    it('derives the panels of a sheet from each panel pointing to it', () => {
      const sheet = anArtwork('sheet-8');

      expect(ids(catalog.panelsOf(sheet))).toEqual(['panel-a', 'panel-b']);
    });
  });

  describe('media lists', () => {
    it('lists artworks, videos and recordings oldest first, undated last', () => {
      const catalog = Catalog.published(
        collections({
          artworks: [anArtwork('a-undated'), anArtwork('a-1990', { date: '1990' })],
          videos: [aVideo('v-1996', { date: '1996' }), aVideo('v-1985', { date: '1985-03' })],
          recordings: [aRecording('r-undated'), aRecording('r-1981', { date: '1981-06-12' })],
        }),
      );

      expect(ids(catalog.artworks())).toEqual(['a-1990', 'a-undated']);
      expect(ids(catalog.videos())).toEqual(['v-1985', 'v-1996']);
      expect(ids(catalog.recordings())).toEqual(['r-1981', 'r-undated']);
    });
  });

  describe('permalinks', () => {
    it('links every page-bearing entry to its current URL', () => {
      const catalog = Catalog.published(
        collections({
          works: [sangreYSueno, aWork('soon', { status: 'upcoming' })],
          texts: [aText('t-12', { work: 'sys', section: 'songs', title: 'Cordillera Real' })],
          artworks: [anArtwork('alcalde')],
          videos: [aVideo('america')],
          recordings: [aRecording('lp')],
        }),
      );

      expect(catalog.permalinks()).toEqual([
        { id: 'sys', path: '/id/sys/', target: '/sangre-y-sueno/' },
        { id: 't-12', path: '/id/t-12/', target: '/sangre-y-sueno/cordillera-real/' },
        { id: 'alcalde', path: '/id/alcalde/', target: '/galeria/alcalde/' },
        { id: 'america', path: '/id/america/', target: '/videos/america/' },
      ]);
    });
  });

  describe('relations used by the record pages', () => {
    const catalog = Catalog.published(
      collections({
        works: [sangreYSueno],
        texts: [
          aText('song-b', { work: 'sys', section: 'songs', order: 2 }),
          aText('tale', { work: 'sys', section: 'tales', order: 1 }),
          aText('hidden', { work: 'sys', section: 'songs', rights: 'pending' }),
        ],
        recordings: [aRecording('take', { texts: ['song-b', 'hidden', 'tale'] })],
        artworks: [
          anArtwork('sheet'),
          anArtwork('panel', { sheet: 'sheet', texts: ['song-b', 'tale'] }),
          anArtwork('orphan-panel', { sheet: 'unpublished-sheet' }),
        ],
      }),
    );
    const [take] = catalog.recordings();
    const panel = catalog.artworks().find((artwork) => artwork.id === 'panel');
    const orphan = catalog.artworks().find((artwork) => artwork.id === 'orphan-panel');

    it('finds the section of a text', () => {
      const [tale] = catalog.textsOf(sangreYSueno);

      expect(tale && catalog.sectionOf(tale).title).toBe('Relatos poéticos');
    });

    it('refuses to answer the section of a text whose section is missing', () => {
      const lost = aText('lost', { work: 'sys', section: 'nowhere' });

      expect(() => catalog.sectionOf(lost)).toThrow(/missing/);
    });

    it('lists the published texts of a recording and of an artwork in editorial order (RF-06)', () => {
      expect(take && ids(catalog.textsOfRecording(take))).toEqual(['tale', 'song-b']);
      expect(panel && ids(catalog.textsIllustratedBy(panel))).toEqual(['tale', 'song-b']);
    });

    it('finds the sheet of a panel only when the sheet is published', () => {
      expect(panel && catalog.sheetOf(panel)?.id).toBe('sheet');
      expect(orphan && catalog.sheetOf(orphan)).toBeUndefined();
      expect(catalog.sheetOf(anArtwork('loose'))).toBeUndefined();
    });
  });

  describe('covers', () => {
    it('finds the published cover of a work, if any', () => {
      const catalog = Catalog.published(
        collections({
          works: [
            aWork('a', { cover: 'lunita' }),
            aWork('b', { cover: 'pending', order: 2 }),
            aWork('c', { order: 3 }),
          ],
          artworks: [anArtwork('lunita'), anArtwork('pending', { rights: 'pending' })],
        }),
      );
      const [a, b, c] = catalog.works();

      expect(a && catalog.coverOf(a)?.id).toBe('lunita');
      expect(b && catalog.coverOf(b)).toBeUndefined();
      expect(c && catalog.coverOf(c)).toBeUndefined();
    });
  });

  describe('tracksIn', () => {
    it('lists the recordings of a disc part in track order, each with its lyrics (RF-13)', () => {
      const disc = {
        id: 'disco',
        title: 'Disco 1984',
        slug: 'disco-1984',
        order: 2,
        recordings: 'Sangre y Sueño (1984)',
      } as const;
      const work = aWork('sys', { slug: 'sangre-y-sueno', sections: [disc] });
      const catalog = Catalog.published(
        collections({
          works: [work],
          texts: [aText('cordillera', { work: 'sys', section: 'disco' })],
          recordings: [
            aRecording('second', {
              collection: 'Sangre y Sueño (1984)',
              trackNumber: 2,
              texts: [],
            }),
            aRecording('first', {
              collection: 'Sangre y Sueño (1984)',
              trackNumber: 1,
              texts: ['cordillera'],
            }),
            aRecording('home', { collection: 'Grabación casera 1', texts: ['cordillera'] }),
          ],
        }),
      );

      expect(catalog.tracksIn(disc).map(({ recording, text }) => [recording.id, text?.id])).toEqual(
        [
          ['first', 'cordillera'],
          ['second', undefined],
        ],
      );
    });

    it('has no tracks in a part made of texts (RF-13)', () => {
      const catalog = Catalog.published(collections({ works: [sangreYSueno] }));

      const songs = { id: 'songs', title: 'Cancionero', slug: 'cancionero', order: 2 };

      expect(catalog.tracksIn(songs)).toEqual([]);
    });
  });

  describe('recordingsByCollection', () => {
    it('groups recordings in the order of the archive list, loose recordings last (RF-24)', () => {
      const catalog = Catalog.published(
        collections({
          recordings: [
            aRecording('interview', { collection: 'Entrevistas', date: '1984' }),
            aRecording('home-1', { collection: 'Grabación casera 1', date: '1993/1995' }),
            aRecording('loose', {}),
            aRecording('studio', { collection: 'Sangre y Sueño (1995–1996)', date: '1995/1996' }),
            aRecording('goethe', { collection: 'Recital 1', date: '1981' }),
            aRecording('home-2', { collection: 'Grabación casera 1', date: '1993/1995' }),
            aRecording('disc', { collection: 'Sangre y Sueño (1984)', date: '1984' }),
          ],
        }),
      );

      expect(
        catalog.recordingsByCollection().map((group) => [group.collection, ids(group.recordings)]),
      ).toEqual([
        ['Sangre y Sueño (1984)', ['disc']],
        ['Recital 1', ['goethe']],
        ['Sangre y Sueño (1995–1996)', ['studio']],
        ['Grabación casera 1', ['home-1', 'home-2']],
        ['Entrevistas', ['interview']],
        [undefined, ['loose']],
      ]);
    });
  });

  describe('showcaseTexts', () => {
    it('keeps the texts that have both a recording and an illustration, in editorial order', () => {
      const catalog = Catalog.published(
        collections({
          works: [sangreYSueno],
          texts: [
            aText('both-late', { work: 'sys', section: 'songs', order: 2 }),
            aText('both-early', { work: 'sys', section: 'songs', order: 1 }),
            aText('audio-only', { work: 'sys', section: 'songs', order: 3 }),
            aText('drawing-only', { work: 'sys', section: 'songs', order: 4 }),
          ],
          recordings: [aRecording('r', { texts: ['both-late', 'both-early', 'audio-only'] })],
          artworks: [anArtwork('a', { texts: ['both-late', 'both-early', 'drawing-only'] })],
        }),
      );

      expect(ids(catalog.showcaseTexts(sangreYSueno))).toEqual(['both-early', 'both-late']);
    });
  });
});
