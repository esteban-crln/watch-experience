import { expect, test } from '@playwright/test';
import { G, garminStartRun, readClock, screen, text, trackErrors, waitFace, C } from './helpers';

test.describe('Version mobile', () => {
  test('menu de navigation repliable', async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto('#/');
    const nav = page.getByRole('navigation', { name: 'Navigation principale' });
    await expect(nav.getByRole('link', { name: 'Comparateur' })).toBeHidden();
    await page.getByRole('button', { name: 'Ouvrir le menu' }).click();
    await nav.getByRole('link', { name: 'Comparateur' }).click();
    await expect(page).toHaveURL(/#\/comparateur$/);
    await expect(nav.getByRole('link', { name: 'Comparateur' })).toBeHidden();
    // Pas de défilement horizontal
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    expect(overflow).toBeLessThanOrEqual(1);
    expect(errors).toEqual([]);
  });

  test('comparateur : sélection de montre, états conservés au changement', async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto('#/comparateur');
    await expect(page.getByRole('tab', { name: 'Garmin Forerunner 265' })).toHaveAttribute('aria-selected', 'true');
    await expect(page.getByTestId('pane-coros')).toBeHidden();
    await waitFace(page, 'garmin');
    await garminStartRun(page);
    await page.waitForTimeout(2000);
    const g1 = readClock(await text(screen(page, 'garmin')), 'Chrono');
    // Passage à la COROS
    await page.getByRole('tab', { name: 'COROS PACE 4' }).click();
    await expect(page.getByTestId('pane-garmin')).toBeHidden();
    await waitFace(page, 'coros');
    await C.press(page, 'down');
    await expect(screen(page, 'coros')).toContainText('Activité quotidienne');
    const watch = await page.frameLocator('iframe[data-sim="coros"]').locator('#case').boundingBox();
    expect(watch!.x).toBeGreaterThanOrEqual(0);
    expect(watch!.x + watch!.width).toBeLessThanOrEqual(page.viewportSize()!.width + 1);
    // Retour à la Garmin : la course a continué
    await page.getByRole('tab', { name: 'Garmin Forerunner 265' }).click();
    await page.waitForTimeout(1500);
    const g2 = readClock(await text(screen(page, 'garmin')), 'Chrono');
    expect(g2).toBeGreaterThan(g1);
    // La COROS a gardé son écran
    await page.getByRole('tab', { name: 'COROS PACE 4' }).click();
    await expect(screen(page, 'coros')).toContainText('Activité quotidienne');
    expect(errors).toEqual([]);
  });

  test('pages simulateurs : la montre tient dans l’écran et répond au toucher', async ({ page }) => {
    for (const [hash, sim] of [['#/garmin-forerunner-265', 'garmin'], ['#/coros-pace-4', 'coros']] as const) {
      await page.goto(hash);
      await waitFace(page, sim);
      const box = await page.frameLocator(`iframe[data-sim="${sim}"]`).locator('#case').boundingBox();
      expect(box!.x).toBeGreaterThanOrEqual(-1);
      expect(box!.x + box!.width).toBeLessThanOrEqual(page.viewportSize()!.width + 1);
      if (sim === 'garmin') {
        await G.press(page, 'start');
        await expect(screen(page, 'garmin')).toContainText('Course sur piste');
        await screen(page, 'garmin').getByText('Course', { exact: true }).first().tap();
        await expect(screen(page, 'garmin')).toContainText('GPS');
      } else {
        await C.press(page, 'dial');
        await expect(screen(page, 'coros')).toContainText('Course sur piste');
      }
    }
  });
});
