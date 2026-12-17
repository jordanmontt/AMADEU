/**
 * The canonical text as published, checked on the real content: every text of the 1981
 * book has its own page, and nothing of the Word document's page layout got into a verse.
 */
import { describe, expect, it } from 'vitest';
import { loadContent } from '../support/load-content';

const content = loadContent('src/content');
const texts1981 = content.texts.filter((text) => text.data.section === 'cancionero-1981');

describe('the 1981 part of Sangre y Sueño (RF-76)', () => {
  it('has the 41 texts of the 1981 book, Encuentros among them', () => {
    expect(texts1981).toHaveLength(41);
    expect(texts1981.map((text) => text.data.title)).toContain('Encuentros');
  });

  it('keeps Encuentros apart from Nuestra Señora de La Paz', () => {
    const nuestraSenora = content.texts.find((text) => text.id === 'nuestra-senora-de-la-paz');

    expect(nuestraSenora?.body).not.toContain('Encuentros');
  });

  it('has no verse that is only a page number', () => {
    const pageNumbers = content.texts.flatMap((text) =>
      text.body
        .split('\n')
        .filter((verse) => /\d{2,}\s*$/.test(verse.replace(/\[\^\d+\]/g, '')))
        .map((verse) => `${text.id}: ${verse}`),
    );

    expect(pageNumbers).toEqual([]);
  });
});
