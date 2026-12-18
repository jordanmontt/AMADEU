/**
 * `<publication-status>`: asks GitHub whether the last change was published (RF-74). While
 * it is being published it asks again every minute. GitHub allows 60 questions an hour
 * without signing in.
 */
import { es } from '../../i18n/es';
import { type CiRun, LATEST_RUN_URL, publicationState } from '../../lib/publication';

const MILLISECONDS_BETWEEN_CHECKS = 60_000;

const dateFormat = new Intl.DateTimeFormat('es', { dateStyle: 'long', timeStyle: 'short' });

interface WorkflowRuns {
  workflow_runs: (CiRun & { updated_at: string })[];
}

class PublicationStatus extends HTMLElement {
  #nextCheck: ReturnType<typeof setTimeout> | undefined;

  connectedCallback(): void {
    void this.#check();
  }

  disconnectedCallback(): void {
    clearTimeout(this.#nextCheck);
  }

  async #check(): Promise<void> {
    try {
      const response = await fetch(LATEST_RUN_URL, { cache: 'no-store' });
      if (!response.ok) {
        throw new Error(`GitHub answered ${response.status}`);
      }
      const { workflow_runs: runs } = (await response.json()) as WorkflowRuns;
      const [run] = runs;
      if (run === undefined) {
        throw new Error('GitHub knows no run');
      }
      const state = publicationState(run);
      this.#show(state, es.publication[state](dateFormat.format(new Date(run.updated_at))));
      if (state === 'publishing' && this.isConnected) {
        this.#nextCheck = setTimeout(() => void this.#check(), MILLISECONDS_BETWEEN_CHECKS);
      }
    } catch (error) {
      console.warn('Publication status:', error);
      this.#show('unknown', es.publication.unknown);
    }
  }

  #show(state: string, message: string): void {
    this.dataset.state = state;
    const status = this.querySelector('[role="status"]');
    if (status !== null) status.textContent = message;
  }
}

customElements.define('publication-status', PublicationStatus);
