import { describe, expect, it } from 'vitest';
import { failureNotice, recipientsIn, testNotice } from '../../scripts/lib/publication-notice';

const FAILURE = {
  change: 'Update Texto “hija-mia”',
  runUrl: 'https://github.com/org/repo/actions/runs/1',
  siteUrl: 'https://archivo.test/',
};

describe('recipientsIn (RF-75)', () => {
  it('reads one address per line', () => {
    expect(recipientsIn('uno@archivo.test\ndos@archivo.test\n')).toEqual([
      'uno@archivo.test',
      'dos@archivo.test',
    ]);
  });

  it('also accepts commas, semicolons, spaces and blank lines', () => {
    expect(recipientsIn(' uno@archivo.test, dos@archivo.test;tres@archivo.test\r\n\r\n')).toEqual([
      'uno@archivo.test',
      'dos@archivo.test',
      'tres@archivo.test',
    ]);
  });

  it('refuses an empty list, so a missing setting is noticed', () => {
    expect(() => recipientsIn(' \n')).toThrow(/MAIL_RECIPIENTS/);
  });

  it('refuses something that is not an address, without showing it in the public log', () => {
    expect(() => recipientsIn('uno@archivo.test\nsin-arroba')).toThrow(/address 2/);
    expect(() => recipientsIn('uno@archivo.test\nsin-arroba')).not.toThrow(/sin-arroba/);
  });
});

describe('failureNotice (RF-75)', () => {
  it('says which change was not published, what happens now and whom to tell', () => {
    const { subject, text } = failureNotice(FAILURE);

    expect(subject).toBe('Un cambio del archivo no se publicó');
    expect(text).toContain('Update Texto “hija-mia”');
    expect(text).toContain('versión anterior');
    expect(text).toContain('Sebastián');
  });

  it('links to the panel page with the state and to the failed run', () => {
    const { text } = failureNotice(FAILURE);

    expect(text).toContain('https://archivo.test/admin/pendientes/');
    expect(text).toContain(FAILURE.runUrl);
  });
});

describe('testNotice (RF-75)', () => {
  it('says that nothing is wrong', () => {
    const { subject, text } = testNotice();

    expect(subject).toMatch(/prueba/i);
    expect(text).toContain('No hay ningún problema');
  });
});
