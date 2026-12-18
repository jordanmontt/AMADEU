/**
 * The chronology of Sangre y Sueño, checked on the real content: every reference the digital
 * archive keeps to the presentation of the book in 1981 is on the site, in order, with the
 * posters, the press cutting and the recordings it speaks of.
 */
import { describe, expect, it } from 'vitest';
import { loadContent } from '../support/load-content';

const content = loadContent('src/content');
const events = content.events
  .filter((event) => event.data.work === 'sangre-y-sueno')
  .sort((a, b) => a.data.order - b.data.order);

function event(id: string) {
  return events.find((entry) => entry.id === id);
}

function signatureOf(artworkId: string): string | undefined {
  return content.artworks.find((artwork) => artwork.id === artworkId)?.data.sourceFile;
}

describe('the chronology of the presentation of 1981 (RF-88)', () => {
  it('tells the 18 events the archive speaks of, from the first evening to the presentation of 1996', () => {
    expect(events.map((entry) => entry.id)).toEqual([
      'velada-en-casa-de-marcelo',
      'plan-de-un-recital',
      'entrevista-en-radio-cristal',
      'recital-goethe-institut',
      'nota-de-prensa-ultima-hora',
      'recital-casa-de-la-cultura',
      'recital-television-universitaria',
      'publicacion-del-libro',
      'feria-del-libro-y-presentacion',
      'recital-arte-y-cultura',
      'premio-cordillera-real',
      'recital-alianza-francesa',
      'otro-recital-casa-de-la-cultura',
      'recitales-oruro-siglo-xx-catavi',
      'disco-de-1984',
      'balada-del-te-quiero-amor',
      'partituras-de-1996',
      'presentacion-de-1996',
    ]);
  });

  it('shows each recital with its poster and, when it was recorded, its audio', () => {
    expect(event('recital-goethe-institut')?.data.recordings).toEqual([
      'recital-goethe-institut-1981',
    ]);
    expect(event('recital-alianza-francesa')?.data.recordings).toEqual([
      'recital-alianza-francesa-1981',
    ]);
    const posters = [
      'recital-goethe-institut',
      'recital-casa-de-la-cultura',
      'recital-alianza-francesa',
      'otro-recital-casa-de-la-cultura',
    ].map((id) => event(id)?.data.artworks.map(signatureOf));

    expect(posters).toEqual([
      ['SYS-00-DOC-49.tif'],
      ['SYS-00-DOC-51.tif'],
      ['SYS-00-DOC-50.tif'],
      ['SYS-00-DOC-48.tif'],
    ]);
  });

  it('keeps the interview of March 1981, the press cutting and the plan of the recital', () => {
    const interview = content.recordings.find((recording) =>
      event('entrevista-en-radio-cristal')?.data.recordings.includes(recording.id),
    );

    expect(interview?.data).toMatchObject({ kind: 'interview', date: '1981-03' });
    expect(event('nota-de-prensa-ultima-hora')?.data.artworks.map(signatureOf)).toEqual([
      'SYS-02-MAN-01.tif',
    ]);
    expect(event('plan-de-un-recital')?.data.artworks).toHaveLength(8);
  });

  it('keeps the loose papers of the folder: the ballad of 1985 and the scores of 1996 with their cover', () => {
    expect(event('balada-del-te-quiero-amor')?.data.artworks.map(signatureOf)).toEqual([
      'SYS-00-MAN-01.tif',
    ]);
    expect(event('partituras-de-1996')?.data.artworks.map(signatureOf)).toEqual([
      'SYS-00-MAN-02.tif',
      'SYS-00-PAR-05.tif',
      'SYS-00-PAR-01.tif',
      'SYS-00-PAR-04.tif',
      'SYS-00-PAR-02.tif',
      'SYS-00-PAR-03.tif',
    ]);
  });
});
