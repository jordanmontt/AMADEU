import AxeBuilder from '@axe-core/playwright';
import { type Page } from '@playwright/test';
import { expect, test } from './support/test';

/**
 * Whether the last change reached the site, on the Pendientes page (RF-74). GitHub's answer
 * is stood in for: the tests never use the network (RT-50).
 */

interface Run {
  status: string;
  conclusion: string | null;
}

const SUCCESS: Run = { status: 'completed', conclusion: 'success' };
const FAILURE: Run = { status: 'completed', conclusion: 'failure' };
const RUNNING: Run = { status: 'in_progress', conclusion: null };

async function gitHubAnswers(page: Page, run: () => Run): Promise<void> {
  await page.route('https://api.github.com/**', (route) =>
    route.fulfill({
      headers: { 'Access-Control-Allow-Origin': '*' },
      json: { workflow_runs: [{ ...run(), updated_at: '2026-12-11T14:30:00Z' }] },
    }),
  );
}

// Requests the service worker passes on would not reach the stand-in.
test.use({ serviceWorkers: 'block' });

function status(page: Page) {
  return page.locator('publication-status').getByRole('status');
}

test.describe('whether the last change was published', () => {
  test('says when it was published (RF-74)', async ({ page }) => {
    await gitHubAnswers(page, () => SUCCESS);
    await page.goto('/admin/pendientes/');

    await expect(status(page)).toContainText('Publicado');
    await expect(status(page)).toContainText('11 de diciembre de 2026');
  });

  test('says that it failed, and whom to tell (RF-74)', async ({ page }) => {
    await gitHubAnswers(page, () => FAILURE);
    await page.goto('/admin/pendientes/');

    await expect(status(page)).toContainText('No se publicó');
    await expect(status(page)).toContainText('Avísale a Sebastián');
  });

  test('follows a change that is being published until it ends (RF-74)', async ({ page }) => {
    await page.clock.install();
    let run = RUNNING;
    await gitHubAnswers(page, () => run);
    await page.goto('/admin/pendientes/');
    await expect(status(page)).toContainText('Publicando');

    run = SUCCESS;
    await page.clock.runFor('01:01');

    await expect(status(page)).toContainText('Publicado');
  });

  test('says so when GitHub cannot be asked (RF-74)', async ({ page }) => {
    await page.goto('/admin/pendientes/');

    await expect(status(page)).toContainText('No se pudo comprobar');
  });

  test('is accessible in its most visible state', async ({ page }) => {
    await gitHubAnswers(page, () => FAILURE);
    await page.goto('/admin/pendientes/');
    await expect(status(page)).toContainText('No se publicó');

    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(results.violations).toEqual([]);
  });
});
