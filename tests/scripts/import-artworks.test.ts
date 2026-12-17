import { describe, expect, it } from 'vitest';
import { artworkData, imageFileName } from '../../scripts/lib/import-artworks';
import { artworkSchema } from '../../src/lib/content/schemas';

const item = {
  source: '000 ARCHIVO MARCELO 2/Imagenes/12A.tif',
  id: 'dibujo-12a',
  title: 'Sangre y sueño',
  kind: 'drawing',
  technique: 'Tinta sobre papel',
  inscription: 'Sangre y sueño',
  sheet: 'dibujo-12',
  texts: ['sangre-y-sueno'],
  alt: 'Viñeta a tinta de un bosque de pinos.',
  rights: 'cleared' as const,
};

describe('artwork import', () => {
  it('stores the web image as WebP named after the entry id', () => {
    expect(imageFileName(item)).toBe('dibujo-12a.webp');
  });

  it('builds a valid entry that names its image through the @media alias (ADR 0063)', () => {
    const data = artworkData(item);

    expect(data).toEqual({
      title: 'Sangre y sueño',
      kind: 'drawing',
      technique: 'Tinta sobre papel',
      inscription: 'Sangre y sueño',
      sheet: 'dibujo-12',
      texts: ['sangre-y-sueno'],
      image: '@media/images/dibujo-12a.webp',
      sourceFile: '12A.tif',
      alt: 'Viñeta a tinta de un bosque de pinos.',
      rights: 'cleared',
    });
    expect(artworkSchema.safeParse(data).success).toBe(true);
  });

  it('keeps the series and the whole path on the disk, where the file name alone repeats (RF-89)', () => {
    const data = artworkData({
      ...item,
      source: 'Dibujos, Acuarelas/Dibujos Folder Rojo - Federico Garcia Lorca - 10/3.tif',
      series: 'Federico García Lorca',
      keepPath: true,
      texts: [],
    });

    expect(data).toMatchObject({
      series: 'Federico García Lorca',
      sourceFile: 'Dibujos, Acuarelas/Dibujos Folder Rojo - Federico Garcia Lorca - 10/3.tif',
    });
    expect(artworkSchema.safeParse(data).success).toBe(true);
  });
});
