import { readFileSync } from 'node:fs';
import { parse } from 'yaml';
import { describe, expect, it } from 'vitest';

interface Workflow {
  on: Record<string, unknown>;
  jobs: Record<string, { if?: string; needs?: string[]; uses?: string }>;
}

function workflow(file: string): Workflow {
  return parse(readFileSync(`.github/workflows/${file}`, 'utf8')) as Workflow;
}

describe('the email about a change that was not published (RF-75)', () => {
  const ci = workflow('ci.yml');
  const { notice } = ci.jobs;

  it('waits for every other job, so any failure is noticed', () => {
    const others = Object.keys(ci.jobs).filter((job) => job !== 'notice');

    expect(notice?.needs).toEqual(expect.arrayContaining(others));
  });

  it('is sent only when a save from the panel fails on main', () => {
    expect(notice?.if).toContain('failure()');
    expect(notice?.if).toContain("github.ref == 'refs/heads/main'");
    expect(notice?.if).toContain("github.event_name == 'push'");
    // The panel saves as its GitHub App, whose name ends in [bot].
    expect(notice?.if).toContain("endsWith(github.actor, '[bot]')");
  });

  it('can also be sent by hand, to try it after changing the addresses', () => {
    expect(notice?.uses).toBe('./.github/workflows/publication-notice.yml');
    expect(Object.keys(workflow('publication-notice.yml').on)).toEqual(
      expect.arrayContaining(['workflow_call', 'workflow_dispatch']),
    );
  });
});
