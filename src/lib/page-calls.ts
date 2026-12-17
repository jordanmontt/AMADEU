/**
 * The calls at the top of a text page (RF-78): one link to each kind of material the text
 * has, in the order the page shows them, with how many pieces there are.
 */
import { es } from '../i18n/es';

/** How many pieces of each kind of material a text has. */
export interface MaterialCounts {
  readonly recordings: number;
  readonly drawings: number;
  readonly scores: number;
  readonly manuscripts: number;
  readonly facsimile: number;
}

export interface PageCall {
  /** The id of the section it leads to, without `#`. */
  readonly anchor: string;
  readonly label: string;
  readonly count: number;
}

export function pageCalls(counts: MaterialCounts): PageCall[] {
  const calls: PageCall[] = [
    { anchor: 'grabaciones', label: es.text.recordingsHeading, count: counts.recordings },
    { anchor: 'dibujos', label: es.text.illustrationsHeading, count: counts.drawings },
    { anchor: 'partituras', label: es.text.scoresHeading, count: counts.scores },
    { anchor: 'cancioneros', label: es.text.manuscriptsHeading, count: counts.manuscripts },
    { anchor: 'pagina-original', label: es.text.facsimileHeading, count: counts.facsimile },
  ];
  return calls.filter((call) => call.count > 0);
}
