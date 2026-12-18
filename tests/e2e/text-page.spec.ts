import type { Locator, Page } from '@playwright/test';
import { expect, test } from './support/test';

/**
 * Everything a text page can show (RF-16 to RF-22), on "Cordillera Real", which has all of
 * it in the fixture content, and on "Luna Andina", which has none of the optional parts.
 */

test.describe('text page @phone', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/sangre-y-sueno/cordillera-real/');
  });

  test('shows the verses of the text (RF-16)', async ({ page }) => {
    await expect(page.getByText('Primer verso de prueba')).toBeVisible();
    await expect(page.getByText('Segundo verso de prueba')).toBeVisible();
  });

  test('shows every version at the same level, in the order of the groups, with source and year (RF-17)', async ({
    page,
  }) => {
    const versions = page.getByRole('list', { name: 'Grabaciones' }).getByRole('listitem');

    await expect(versions).toHaveCount(2);
    await expect(versions.nth(0)).toContainText('Sangre y Sueño (1984), 1984');
    await expect(versions.nth(1)).toContainText('Grabación casera 1, 1994');
    await expect(page.getByText('Versión principal')).toHaveCount(0);
  });

  test('credits the performers and the people behind each version (RF-17)', async ({ page }) => {
    const disc = page.getByRole('list', { name: 'Grabaciones' }).getByRole('listitem').first();

    await expect(disc).toContainText(
      'Marcelo de Urioste (voz y guitarra). Dirección musical: Persona de prueba.',
    );
  });

  test('shows the facsimile of the printed page (RF-20)', async ({ page }) => {
    const facsimile = page.getByRole('region', { name: 'Página original' });

    await expect(
      facsimile.getByRole('img', { name: /Página impresa de Cordillera Real/ }),
    ).toBeVisible();
  });

  test('shows the critical notes when there are some (RF-21)', async ({ page }) => {
    const notes = page.getByRole('region', { name: 'Notas críticas' });

    await expect(notes).toContainText('variante del segundo verso');
  });

  test('links each note call in the verses to its note of the edition, and back (RF-21)', async ({
    page,
  }) => {
    const notes = page.getByRole('region', { name: 'Notas de la edición' });

    await page.getByRole('link', { name: 'Nota 1', exact: true }).click();

    await expect(page).toHaveURL(/#nota-1$/);
    await expect(notes.locator(':target')).toContainText('sobre el segundo verso');
    await expect(notes).toContainText('Nota de prueba sobre el título.');

    await notes.getByRole('link', { name: 'Volver al verso de la nota 1' }).click();

    await expect(page).toHaveURL(/#llamada-1$/);
  });

  test('keeps the indentation of verses (RF-16)', async ({ page }) => {
    const stanza = page.locator('.verses p').first();

    await expect(stanza).toHaveCSS('white-space', 'pre-wrap');
  });

  test('names the edition the text comes from and says it is provisional (RF-22)', async ({
    page,
  }) => {
    const record = page.getByRole('region', { name: 'Ficha' });

    await expect(record).toContainText('Tomo I de El regocijo de vivir');
    await expect(record).toContainText('Plural');
    await expect(page.getByText(/Texto provisional/)).toBeVisible();
  });

  test('gives its other titles (RF-35)', async ({ page }) => {
    await expect(
      page.getByText('También titulado «Cordillera de los Andes» (LP Discolandia 1984).'),
    ).toBeVisible();
  });

  test('leaves out the optional parts a text does not have (RF-18, RF-20, RF-21)', async ({
    page,
  }) => {
    await page.goto('/sangre-y-sueno/luna-andina/');

    await expect(page.getByText('Grabación no disponible en el archivo.')).toBeVisible();
    await expect(page.getByRole('region', { name: 'Notas críticas' })).toHaveCount(0);
    await expect(page.getByRole('region', { name: 'Página original' })).toHaveCount(0);
    await expect(page.getByText(/También titulado/)).toHaveCount(0);
  });
});

test.describe('drawing sheets', () => {
  test('a sheet shows its panels, and a panel links back to its sheet (RF-28)', async ({
    page,
  }) => {
    await page.goto('/galeria/hoja-prueba/');
    const panels = page.getByRole('region', { name: 'Viñetas de esta hoja' });

    await panels.getByRole('link', { name: /recortado de la hoja/ }).click();

    await expect(page).toHaveURL('/galeria/panel-prueba/');
    await expect(
      page
        .getByRole('region', { name: 'Hoja completa' })
        .getByRole('link', { name: /varios dibujos pequeños/ }),
    ).toBeVisible();
  });
});

test.describe('drawings of a song', () => {
  test('a drawing leads to the gallery of all the drawings of its song (RF-29)', async ({
    page,
  }) => {
    await page.goto('/sangre-y-sueno/cordillera-real/');
    await page.getByRole('img', { name: /toca la guitarra/ }).click();

    await expect(page).toHaveURL('/galeria/?cancion=t-cordillera');
    await expect(page.getByLabel('Canción')).toHaveValue('t-cordillera');
    // Its drawing and, since RF-84 and RF-86, its score and its songbook page.
    await expect(page.getByRole('status')).toHaveText('3 imágenes');
  });
});

/**
 * The poem beside its drawings (RF-77) and the calls at the top of the page (RF-78), on
 * "Cordillera Real", which has two recordings, a drawing and a printed page in the fixture.
 */
test.describe('text page layout', () => {
  const versesColumn = (page: Page): Locator => page.getByRole('region', { name: 'Letra' });

  test('keeps the whole poem in view beside the drawings while the page scrolls (RF-77)', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto('/sangre-y-sueno/cordillera-real/');
    const verses = await versesColumn(page).boundingBox();
    const drawings = await page.getByRole('region', { name: 'Dibujos' }).boundingBox();

    expect(verses?.x ?? 0).toBeLessThan(drawings?.x ?? 0);
    await expect(versesColumn(page)).toHaveCSS('position', 'sticky');
  });

  test('lets a poem taller than the screen scroll with the page (RF-77)', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 120 });
    await page.goto('/sangre-y-sueno/cordillera-real/');

    await expect(versesColumn(page)).toHaveCSS('position', 'static');
  });

  test('puts the poem first and the drawings after it on a phone (RF-77) @phone', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/sangre-y-sueno/cordillera-real/');
    const verses = await versesColumn(page).boundingBox();
    const drawings = await page.getByRole('region', { name: 'Dibujos' }).boundingBox();

    expect(verses?.y ?? 0).toBeLessThan(drawings?.y ?? 0);
  });

  test('calls each kind of material at the top, with how much there is (RF-78) @phone', async ({
    page,
  }) => {
    await page.goto('/sangre-y-sueno/cordillera-real/');
    const calls = page.getByRole('navigation', { name: 'En esta página' }).getByRole('link');

    await expect(calls).toHaveText([
      /Grabaciones\s*2/,
      /Dibujos\s*1/,
      /Partituras\s*1/,
      /Cancioneros y manuscritos\s*1/,
      /Página original\s*1/,
    ]);
    await calls.filter({ hasText: 'Dibujos' }).click();
    await expect(page).toHaveURL(/#dibujos$/);
  });

  test('shows the scores in their own section, apart from the drawings (RF-84) @phone', async ({
    page,
  }) => {
    await page.goto('/sangre-y-sueno/cordillera-real/');
    const scores = page.getByRole('region', { name: 'Partituras' });

    await expect(scores.getByRole('img')).toHaveCount(1);
    await expect(page.getByRole('region', { name: 'Dibujos' }).getByRole('img')).toHaveCount(1);
  });

  test('shows the songbook and manuscript pages in their own section (RF-86) @phone', async ({
    page,
  }) => {
    await page.goto('/sangre-y-sueno/cordillera-real/');
    const pages = page.getByRole('region', { name: 'Cancioneros y manuscritos' });

    await expect(pages.getByRole('img', { name: /Cancionero/ })).toHaveCount(1);
    // An approximate date reads as an interval, not as it is stored (1976/1979).
    await expect(pages).toContainText('1976–1979');
    await expect(page.getByRole('region', { name: 'Dibujos' }).getByRole('img')).toHaveCount(1);
  });

  test('leaves out the calls for what a text does not have (RF-78)', async ({ page }) => {
    await page.goto('/sangre-y-sueno/luna-andina/');

    await expect(page.getByRole('navigation', { name: 'En esta página' })).toHaveCount(0);
  });
});
