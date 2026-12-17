import { expect, test } from '@playwright/test';

/** The gallery in sections (RF-89), on the fixture: Sangre y Sueño, a series and the rest. */
test.describe('gallery sections', () => {
  test('shows the work first, then each series with its description, then the rest (RF-89) @phone', async ({
    page,
  }) => {
    await page.goto('/galeria/');

    await expect(page.getByRole('heading', { level: 2 })).toHaveText([
      'Sangre y Sueño',
      'Caballos',
      'Otras imágenes',
    ]);
    const horses = page.getByRole('region', { name: 'Caballos' });
    await expect(horses).toContainText('Los caballos que Marcelo dibujó durante años.');
    await expect(horses.getByRole('img')).toHaveCount(1);
    await expect(
      page.getByRole('region', { name: 'Otras imágenes' }).getByRole('img', { name: /Marcelo/ }),
    ).toHaveCount(1);
  });

  test('hides the sections a filter leaves empty (RF-89)', async ({ page }) => {
    await page.goto('/galeria/?tipo=fotografia');

    await expect(page.getByRole('region', { name: 'Otras imágenes' })).toBeVisible();
    await expect(page.getByRole('region', { name: 'Sangre y Sueño' })).toBeHidden();
    await expect(page.getByRole('region', { name: 'Caballos' })).toBeHidden();
  });
});
