import { type Locator, type Page } from '@playwright/test';
import { expect, test } from './support/test';
import AxeBuilder from '@axe-core/playwright';

/**
 * The persistent player (RF-47, RF-48). Most fixture recordings last 60 s, so a test can
 * check the player while it sounds without racing the end of the track. "Alcalde de la
 * canción" lasts 2 s, to see the player move on to the next track.
 *
 * Firefox needs a sound card to play anything; the CI workflow gives the Linux runner a
 * virtual one (see .github/workflows/ci.yml).
 */

function player(page: Page): Locator {
  return page.getByRole('region', { name: 'Reproductor' });
}

/** Seconds played of the current track, as the position slider shows them. */
async function position(page: Page): Promise<number> {
  return Number(
    await player(page).getByRole('slider', { name: 'Posición en la grabación' }).inputValue(),
  );
}

/**
 * The player shows `title` and really plays it: the position moves forward. Checking the
 * player's own "playing" state alone would pass even if the browser could not play the file.
 */
async function expectSounding(page: Page, title: string): Promise<void> {
  await expect(player(page).locator('[data-title]')).toHaveText(title);
  await expect(page.locator('amadeu-player')).toHaveAttribute('data-playing');
  const start = await position(page);
  await expect.poll(() => position(page), { timeout: 10_000 }).toBeGreaterThan(start);
  await expect(player(page).getByRole('status')).not.toHaveText(/No se pudo cargar/);
}

test.describe('persistent player', () => {
  test('stays hidden until something is played (RF-47)', async ({ page }) => {
    await page.goto('/sangre-y-sueno/cordillera-real/');

    await expect(player(page)).toBeHidden();
  });

  test('plays a song, links to its lyrics and keeps sounding across pages (RF-47, RF-49) @phone', async ({
    page,
  }) => {
    await page.goto('/sangre-y-sueno/cordillera-real/');
    await page.evaluate(() => {
      (window as unknown as { notReloaded: boolean }).notReloaded = true;
    });

    await page.getByRole('button', { name: 'Escuchar «Cordillera Real»' }).first().click();

    await expectSounding(page, 'Cordillera Real');
    await expect(player(page).getByRole('link', { name: 'Cordillera Real' })).toHaveAttribute(
      'href',
      '/sangre-y-sueno/cordillera-real/',
    );
    await expect(page.getByRole('button', { name: 'Pausar «Cordillera Real»' })).toBeVisible();
    const playedBefore = await position(page);

    await page
      .getByRole('navigation', { name: 'Principal' })
      .getByRole('link', { name: 'Galería' })
      .click();

    await expect(page).toHaveURL('/galeria/');
    expect(await page.evaluate(() => 'notReloaded' in window)).toBe(true);
    // Same recording, carried on from where it was: not restarted by the new page.
    expect(await position(page)).toBeGreaterThanOrEqual(playedBefore);
    await expectSounding(page, 'Cordillera Real');
  });

  test('a playing recording can be paused from its own button and from the player (RF-48)', async ({
    page,
  }) => {
    await page.goto('/escuchar/');
    const discolandia = page.getByRole('list', { name: 'Sangre y Sueño (1984)' });
    await discolandia.getByRole('button', { name: 'Escuchar «Cordillera Real»' }).click();
    await expectSounding(page, 'Cordillera Real');

    await discolandia.getByRole('button', { name: 'Pausar «Cordillera Real»' }).click();

    await expect(page.locator('amadeu-player')).not.toHaveAttribute('data-playing');
    await expect(player(page).getByRole('button', { name: 'Reproducir' })).toBeVisible();
    const pausedAt = await position(page);
    await page.waitForTimeout(1500);
    expect(await position(page)).toBe(pausedAt);

    await player(page).getByRole('button', { name: 'Reproducir' }).click();

    await expect(player(page).getByRole('button', { name: 'Pausar' })).toBeVisible();
    await expectSounding(page, 'Cordillera Real');
  });

  test('a collection plays on by itself, in order (RF-48)', async ({ page }) => {
    await page.goto('/escuchar/');
    const home = page.getByRole('list', { name: 'Grabación casera 1' });

    await home.getByRole('button', { name: 'Escuchar «Alcalde de la canción»' }).click();

    // The 2-second first track ends, and the player goes on with the next one by itself.
    await expect(player(page).locator('[data-title]')).toHaveText('Cordillera Real', {
      timeout: 15_000,
    });
    await expectSounding(page, 'Cordillera Real');
    await expect(player(page).getByRole('button', { name: 'Siguiente' })).toBeDisabled();
    await expect(player(page).getByRole('button', { name: 'Anterior' })).toBeEnabled();
  });

  test('a collection hands its tracks to the player once, not once per recording (RF-54)', async ({
    page,
  }) => {
    await page.goto('/escuchar/');
    const home = page.getByRole('list', { name: 'Grabación casera 1' });

    // Written once, on the list itself, however many buttons the list has.
    await expect(home).toHaveAttribute('data-player-tracks', /Cordillera Real/);
    await expect(home.locator('[data-player-tracks]')).toHaveCount(0);
  });

  test('"listen to the whole work" queues the first version of each song (RF-14)', async ({
    page,
  }) => {
    await page.goto('/sangre-y-sueno/');
    await expect(page.getByText('2 grabaciones, 1 min')).toBeVisible();

    await page.getByRole('button', { name: 'Escuchar toda la obra' }).click();

    await expectSounding(page, 'Cordillera Real');
    await expect(player(page).locator('[data-collection]')).toHaveText('Sangre y Sueño (1984)');
    await player(page).getByRole('button', { name: 'Cola 2 grabaciones' }).click();
    const queue = player(page).getByRole('list');
    await expect(queue.getByRole('listitem')).toHaveCount(2);
    await expect(queue.getByRole('listitem').nth(1)).toContainText('Alcalde de la canción');
  });

  test('recordings can be added to the queue, played from it and removed (RF-48)', async ({
    page,
  }) => {
    await page.goto('/escuchar/');
    const home = page.getByRole('list', { name: 'Grabación casera 1' });
    const status = player(page).getByRole('status');

    await home.getByRole('button', { name: 'Agregar «Alcalde de la canción» a la cola' }).click();
    await expect(status).toHaveText('Agregada a la cola.');
    await expect(player(page).locator('[data-title]')).toHaveText('Alcalde de la canción');
    await expect(page.locator('amadeu-player')).not.toHaveAttribute('data-playing');

    await home.getByRole('button', { name: 'Agregar «Cordillera Real» a la cola' }).click();
    await home.getByRole('button', { name: 'Agregar «Cordillera Real» a la cola' }).click();
    await expect(status).toHaveText('Ya estaba en la cola.');

    await player(page).getByRole('button', { name: 'Cola 2 grabaciones' }).click();
    const queue = player(page).getByRole('list');
    await queue.getByRole('button', { name: /^Cordillera Real/ }).click();
    await expectSounding(page, 'Cordillera Real');
    await expect(queue.getByRole('listitem').nth(1)).toHaveAttribute('aria-current', 'true');

    await queue.getByRole('button', { name: 'Quitar «Alcalde de la canción» de la cola' }).click();

    await expect(queue.getByRole('listitem')).toHaveCount(1);
    await expectSounding(page, 'Cordillera Real');

    await queue.getByRole('button', { name: 'Quitar «Cordillera Real» de la cola' }).click();

    await expect(player(page)).toBeHidden();
  });

  test('the home page plays a song from its drawing', async ({ page }) => {
    await page.goto('/');

    await page
      .getByRole('region', { name: 'Para empezar a escuchar' })
      .getByRole('button', { name: 'Escuchar «Cordillera Real»' })
      .click();

    await expectSounding(page, 'Cordillera Real');
  });

  test('the open player and its queue are accessible (RF-56)', async ({ page, browserName }) => {
    await page.goto('/escuchar/');
    await page
      .getByRole('list', { name: 'Grabación casera 1' })
      .getByRole('button', { name: 'Escuchar «Alcalde de la canción»' })
      .click();
    await player(page).getByRole('button', { name: /^Cola/ }).click();

    const results = await new AxeBuilder({ page })
      .include('amadeu-player')
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      // Playwright's Firefox crashes while axe's target-size rule inspects the open queue
      // (logged upstream, not yet narrowed down). Chromium and WebKit still check it.
      .disableRules(browserName === 'firefox' ? ['target-size'] : [])
      .analyze();

    expect(results.violations).toEqual([]);
  });
});
