import { parse } from 'yaml';
import { describe, expect, it } from 'vitest';
import { yamlEntry } from '../../scripts/lib/content-files';
import { ASTRO_YAML } from '../support/load-content';

describe('yamlEntry', () => {
  it('writes a full date so the site reads it back as text, not as a date (RF-71)', () => {
    const written = yamlEntry({ date: '1981-07-31', month: '1981-03', year: '1981' });

    expect(parse(written, ASTRO_YAML)).toEqual({
      date: '1981-07-31',
      month: '1981-03',
      year: '1981',
    });
  });
});
