import { describe, expect, it } from 'vitest';
import { pageCalls } from './page-calls';

describe('pageCalls', () => {
  it('calls each kind of material the text has, in reading order, with how much (RF-78, RF-84, RF-86)', () => {
    expect(
      pageCalls({ recordings: 3, drawings: 10, scores: 2, manuscripts: 4, facsimile: 1 }),
    ).toEqual([
      { anchor: 'grabaciones', label: 'Grabaciones', count: 3 },
      { anchor: 'dibujos', label: 'Dibujos', count: 10 },
      { anchor: 'partituras', label: 'Partituras', count: 2 },
      { anchor: 'cancioneros', label: 'Cancioneros y manuscritos', count: 4 },
      { anchor: 'pagina-original', label: 'Página original', count: 1 },
    ]);
  });

  it('leaves out what the text does not have (RF-78)', () => {
    expect(
      pageCalls({ recordings: 0, drawings: 2, scores: 0, manuscripts: 0, facsimile: 0 }),
    ).toEqual([{ anchor: 'dibujos', label: 'Dibujos', count: 2 }]);
    expect(
      pageCalls({ recordings: 0, drawings: 0, scores: 0, manuscripts: 0, facsimile: 0 }),
    ).toEqual([]);
  });
});
