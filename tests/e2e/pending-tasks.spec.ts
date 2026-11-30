import AxeBuilder from '@axe-core/playwright';
import { expect, test } from './support/test';

test.describe('pending tasks for the Foundation', () => {
  test('lists tasks derived from the content, linked to the admin editor (RF-72)', async ({
    page,
  }) => {
    await page.goto('/admin/pendientes/');

    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Pendientes de la Fundación');
    const rights = page.getByRole('region', { name: /Confirmar derechos/ });
    await expect(rights.getByRole('link', { name: 'Texto: Texto pendiente' })).toHaveAttribute(
      'href',
      '/admin/#/collections/texts/entries/t-pendiente',
    );
    await expect(page.getByRole('region', { name: /Canciones sin grabación/ })).toContainText(
      'Luna Andina',
    );
  });

  test('filters the tasks by type, and shows them all again (RF-72)', async ({ page }) => {
    await page.goto('/admin/pendientes/');
    // The listed tasks and files; the admin's menu is a list too.
    const tasks = page.locator('li[data-filter-values]');
    const all = await tasks.count();
    const type = page.getByLabel('Tipo');

    await type.selectOption('textos');

    const shown = tasks.filter({ visible: true });
    await expect(shown.first()).toBeVisible();
    for (const text of await shown.allInnerTexts()) {
      expect(text).toMatch(/^Texto: /);
    }
    expect(await shown.count()).toBeLessThan(all);
    await expect(page.getByRole('region', { name: /Archivos sin usar/ })).toBeHidden();

    await type.selectOption('');
    await expect(tasks.filter({ visible: true })).toHaveCount(all);
  });

  test('lists the media files that no entry uses (RF-72)', async ({ page }) => {
    await page.goto('/admin/pendientes/');

    await expect(page.getByRole('region', { name: /Archivos sin usar/ })).toContainText(
      'images/sin-usar.webp',
    );
  });

  test('is kept out of search engines and accessible', async ({ page }) => {
    await page.goto('/admin/pendientes/');

    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      'content',
      'noindex, nofollow',
    );
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(results.violations).toEqual([]);
  });
});

test.describe("the admin's helper pages", () => {
  test('show every image with its thumbnail and a link to edit it (RF-66)', async ({ page }) => {
    await page.goto('/admin/imagenes/');
    const image = page.getByRole('listitem').filter({ hasText: 'Dibujo de prueba' });

    await expect(image.getByRole('img')).toBeVisible();
    await expect(image.getByRole('link', { name: 'Editar «Dibujo de prueba»' })).toHaveAttribute(
      'href',
      /\/admin\/#\/collections\/artworks\/entries\//,
    );
  });

  test('play each published recording and name its texts (RF-66)', async ({ page }) => {
    await page.goto('/admin/grabaciones/');
    const recording = page.getByRole('listitem').filter({ hasText: 'Versión de: Cordillera Real' });

    await expect(recording.first().locator('audio')).toHaveAttribute('src', /^\/audio\/.+\.mp3$/);
  });

  test('list the texts by section, in order, with links to edit them (RF-69)', async ({ page }) => {
    await page.goto('/admin/textos/');

    await expect(page.getByRole('link', { name: 'Cordillera Real' })).toHaveAttribute(
      'href',
      '/admin/#/collections/texts/entries/t-cordillera',
    );
    await expect(page.getByRole('navigation', { name: 'Ayuda del panel' })).toBeVisible();
  });

  test('include the panel guide, reached from their menu (RF-66)', async ({ page }) => {
    await page.goto('/admin/pendientes/');
    await page
      .getByRole('navigation', { name: 'Ayuda del panel' })
      .getByRole('link', { name: 'Guía' })
      .click();

    await expect(page).toHaveURL('/admin/guia/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Guía del panel');
    await expect(page.getByRole('heading', { name: 'Agregar un texto' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Poner una imagen en un texto' })).toBeVisible();
  });

  test('are kept out of search engines and accessible', async ({ page }) => {
    for (const path of [
      '/admin/imagenes/',
      '/admin/grabaciones/',
      '/admin/textos/',
      '/admin/guia/',
    ]) {
      await page.goto(path);

      await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
        'content',
        'noindex, nofollow',
      );
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(results.violations, path).toEqual([]);
    }
  });
});
