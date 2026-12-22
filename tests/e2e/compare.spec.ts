import { expect, test } from '@playwright/test';
import { C, corosStartRun, elapsed, frame, G, garminStartRun, screen, text, trackErrors, waitFace } from './helpers';

test.describe('Comparateur', () => {
  let errors: string[];
  test.beforeEach(async ({ page }) => {
    errors = trackErrors(page);
    await page.goto('#/comparateur');
    await waitFace(page, 'garmin');
    await waitFace(page, 'coros');
  });
  test.afterEach(() => expect(errors).toEqual([]));

  test('les deux montres côte à côte, Garmin à gauche et COROS à droite', async ({ page }) => {
    const g = await page.getByTestId('pane-garmin').boundingBox();
    const c = await page.getByTestId('pane-coros').boundingBox();
    expect(g && c && g.x < c.x).toBeTruthy();
    expect(Math.abs((g?.y ?? 0) - (c?.y ?? 1))).toBeLessThan(2);
    // Mode comparateur : panneau sous la montre, en-tête COROS masqué
    await expect(frame(page, 'garmin').locator('html')).toHaveClass(/wx-compare/);
    await expect(frame(page, 'coros').locator('.top')).toBeHidden();
    // La montre entière tient dans la hauteur de son cadre
    for (const [sim, sel] of [['garmin', '#case'], ['coros', '#case']] as const) {
      const iframe = await page.locator(`iframe[data-sim="${sim}"]`).boundingBox();
      const watch = await frame(page, sim).locator(sel).boundingBox();
      expect(watch!.height).toBeLessThanOrEqual(iframe!.height);
    }
  });

  test('les deux montres tournent en même temps avec des données indépendantes', async ({ page }) => {
    await garminStartRun(page);
    // La COROS reste sur son cadran pendant la course Garmin
    await expect(screen(page, 'coros')).toContainText('78%');
    await corosStartRun(page);
    await page.waitForTimeout(5000);
    const g1 = await elapsed(page, 'garmin');
    const c1 = await elapsed(page, 'coros');
    expect(c1).toBeGreaterThan(0);
    expect(g1).toBeGreaterThan(c1);
    // Pause de la Garmin : la COROS continue
    for (let i = 0; i < 4 && !(await text(screen(page, 'garmin'))).includes('Arrêté'); i++) await G.press(page, 'start');
    await expect(screen(page, 'garmin')).toContainText('Arrêté');
    await page.waitForTimeout(3000);
    await expect(screen(page, 'garmin')).toContainText('Arrêté');
    const c2 = await elapsed(page, 'coros');
    expect(c2).toBeGreaterThan(c1);
    // Alerte COROS sans effet sur la Garmin
    await frame(page, 'coros').locator('#p-sim button[data-hr="156"]').click();
    await expect(frame(page, 'coros').locator('#ovl')).toContainText('FC trop élevée', { timeout: 15_000 });
    await expect(frame(page, 'garmin').locator('#ovl')).not.toContainText('FC trop élevée');
    // États enregistrés sous deux clés distinctes
    const keys = await page.evaluate(() => Object.keys(sessionStorage).sort());
    expect(keys).toEqual(expect.arrayContaining(['fr265-sim-v1', 'pace4-sim-v1']));
  });

  test('le clavier pilote seulement la montre active', async ({ page }) => {
    const gScr = screen(page, 'garmin');
    const cScr = screen(page, 'coros');
    await frame(page, 'garmin').locator('.panel h1').click();
    await expect(page.getByTestId('pane-garmin')).toHaveClass(/is-focused/);
    await expect(page.getByTestId('pane-garmin')).toContainText('Clavier actif');
    await page.keyboard.press('Enter');
    await page.waitForTimeout(400);
    await expect(gScr).toContainText('Course sur piste');
    await expect(cScr).toContainText('78%');
    await page.keyboard.press('Escape');
    await page.waitForTimeout(400);

    await frame(page, 'coros').locator('.ctl').click({ position: { x: 2, y: 2 } });
    await expect(page.getByTestId('pane-coros')).toHaveClass(/is-focused/);
    await expect(page.getByTestId('pane-garmin')).not.toHaveClass(/is-focused/);
    await page.keyboard.press('Enter');
    await page.waitForTimeout(400);
    await expect(cScr).toContainText('Course sur piste');
    await expect(gScr).toContainText('78 %');
  });

  test('boutons physiques des deux montres dans le comparateur', async ({ page }) => {
    await G.press(page, 'down');
    await expect(screen(page, 'garmin')).toContainText('Rapport matinal');
    await C.press(page, 'down');
    await expect(screen(page, 'coros')).toContainText('Activité quotidienne');
    await G.long(page, 'up');
    await expect(screen(page, 'garmin')).toContainText('Menu');
    await C.long(page, 'back');
    await expect(screen(page, 'coros')).toContainText('Boîte à outils');
  });

  test('contenu de comparaison et liens vers les pages complètes', async ({ page }) => {
    await expect(page.locator('.ctable tbody tr')).toHaveCount(8);
    await expect(page.locator('.scenario')).toHaveCount(4);
    await page.getByTestId('pane-coros').getByRole('link', { name: 'Page complète' }).click();
    await expect(page).toHaveURL(/#\/coros-pace-4$/);
    await waitFace(page, 'coros');
  });
});
