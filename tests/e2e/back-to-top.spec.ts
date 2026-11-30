import { type Page } from '@playwright/test';
import { expect, test } from './support/test';

/**
 * The "back to the top" button of long pages (RF-73): hidden at the top, shown once the
 * reader has scrolled down, and never on top of the player. A short window makes any page
 * long enough.
 */

const LONG_PAGE = '/sangre-y-sueno/cordillera-real/';

function backToTop(page: Page) {
  return page.getByRole('button', { name: 'Volver arriba' });
}

async function scrollToBottom(page: Page): Promise<void> {
  await page.evaluate(() => {
    window.scrollTo(0, document.documentElement.scrollHeight);
  });
}

test.describe('back to the top @phone', () => {
  test.use({ viewport: { width: 390, height: 480 } });

  test('is hidden at the top of the page (RF-73)', async ({ page }) => {
    await page.goto(LONG_PAGE);

    await expect(backToTop(page)).toBeHidden();
  });

  test('appears far down the page and takes the reader back to the top (RF-73)', async ({
    page,
  }) => {
    await page.goto(LONG_PAGE);
    await scrollToBottom(page);

    await backToTop(page).click();

    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
    await expect(backToTop(page)).toBeHidden();
  });

  test('works again after moving to another page (RF-73)', async ({ page }) => {
    await page.goto('/sangre-y-sueno/');
    await page.getByRole('link', { name: 'Cordillera Real' }).first().click();
    await expect(page).toHaveURL(LONG_PAGE);
    await scrollToBottom(page);

    await expect(backToTop(page)).toBeVisible();
  });

  test('does not cover the player (RF-73)', async ({ page }) => {
    await page.goto(LONG_PAGE);
    await page
      .getByRole('button', { name: /^Escuchar «/ })
      .first()
      .click();
    const player = page.getByRole('region', { name: 'Reproductor' });
    await expect(player).toBeVisible();
    await scrollToBottom(page);

    const button = await backToTop(page).boundingBox();
    const bar = await player.boundingBox();
    expect(button).not.toBeNull();
    expect(bar).not.toBeNull();
    expect((button?.y ?? 0) + (button?.height ?? 0)).toBeLessThanOrEqual(bar?.y ?? 0);
  });
});
