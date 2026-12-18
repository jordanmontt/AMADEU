/**
 * Whether the last change saved in the panel reached the site (RF-74): the result of the
 * last CI run on `main`, which publishes it (ADR 0056). The repository is public, so GitHub
 * answers without signing in.
 */

/** The last CI run on `main`. The panel saves to this repository and branch. */
export const LATEST_RUN_URL =
  'https://api.github.com/repos/jordanmontt/AMADEU/actions/workflows/ci.yml/runs' +
  '?branch=main&event=push&per_page=1';

/** What GitHub says of a CI run; `conclusion` is null until it ends. */
export interface CiRun {
  readonly status: string;
  readonly conclusion: string | null;
}

export type PublicationState = 'publishing' | 'published' | 'failed';

export function publicationState({ status, conclusion }: CiRun): PublicationState {
  if (status !== 'completed') {
    return 'publishing';
  }
  return conclusion === 'success' ? 'published' : 'failed';
}
