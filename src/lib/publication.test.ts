import { readFileSync } from 'node:fs';
import { parse } from 'yaml';
import { describe, expect, it } from 'vitest';
import { LATEST_RUN_URL, publicationState } from './publication';

describe('publicationState (RF-74)', () => {
  it('is published when the last run ended well', () => {
    expect(publicationState({ status: 'completed', conclusion: 'success' })).toBe('published');
  });

  it.each(['queued', 'in_progress', 'waiting'])('is publishing while the run is %s', (status) => {
    expect(publicationState({ status, conclusion: null })).toBe('publishing');
  });

  it.each(['failure', 'timed_out', 'cancelled'])('is failed when the run ended in %s', (end) => {
    expect(publicationState({ status: 'completed', conclusion: end })).toBe('failed');
  });
});

describe('LATEST_RUN_URL (RF-74)', () => {
  it('asks about the repository and branch the panel saves to', () => {
    const { backend } = parse(readFileSync('public/admin/config.yml', 'utf8')) as {
      backend: { repo: string; branch: string };
    };
    const url = new URL(LATEST_RUN_URL);

    expect(url.pathname).toBe(`/repos/${backend.repo}/actions/workflows/ci.yml/runs`);
    expect(url.searchParams.get('branch')).toBe(backend.branch);
  });
});
