import { expect, test } from '@playwright/test';

/** The chronology of a work (RF-88), on the fixture: two events listed out of order. */
test.describe('chronology of a work', () => {
  test('is reached from the work page (RF-88)', async ({ page }) => {
    await page.goto('/sangre-y-sueno/');

    await page.getByRole('link', { name: 'Cronología' }).click();

    await expect(page).toHaveURL('/sangre-y-sueno/cronologia/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Cronología');
  });

  test('tells the events in order, each with when, what the archive keeps and its doubts (RF-88) @phone', async ({
    page,
  }) => {
    await page.goto('/sangre-y-sueno/cronologia/');
    const events = page.getByRole('article');

    await expect(events.getByRole('heading', { level: 2 })).toHaveText([
      'Velada en casa de Marcelo',
      'Primer recital, Goethe-Institut',
    ]);
    const first = events.first();
    await expect(first).toContainText('Antes de marzo de 1981');
    await expect(first).toContainText('Por confirmar: No se sabe el día.');
    await expect(first.getByRole('link', { name: 'Cordillera Real' })).toHaveAttribute(
      'href',
      '/sangre-y-sueno/cordillera-real/',
    );
    await expect(first.getByRole('link', { name: /Video de prueba/ })).toBeVisible();

    const recital = events.nth(1);
    await expect(recital).toContainText('El afiche y el audio completo del recital.');
    await expect(recital.getByRole('img')).toHaveCount(1);
    await expect(recital.getByRole('button', { name: 'Escuchar «Cordillera Real»' })).toBeVisible();
  });
});
