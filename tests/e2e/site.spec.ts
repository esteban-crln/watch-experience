import { expect, test } from '@playwright/test';
import { frame, trackErrors, waitFace } from './helpers';

const ROUTES = [
  { hash: '#/', heading: /WATCH\s*EXPERIENCE/ },
  { hash: '#/garmin-forerunner-265', heading: 'Garmin Forerunner 265', sim: 'garmin' as const },
  { hash: '#/coros-pace-4', heading: 'COROS PACE 4', sim: 'coros' as const },
  { hash: '#/comparateur', heading: 'Garmin Forerunner 265 vs COROS PACE 4' },
];

test.describe('Site, navigation et ressources', () => {
  for (const r of ROUTES) {
    test(`accès direct et actualisation : ${r.hash}`, async ({ page }) => {
      const errors = trackErrors(page);
      const failed: string[] = [];
      page.on('response', (res) => res.status() >= 400 && failed.push(`${res.status()} ${res.url()}`));
      await page.goto(r.hash);
      await expect(page.getByRole('heading', { level: 1 })).toContainText(r.heading);
      await page.reload();
      await expect(page.getByRole('heading', { level: 1 })).toContainText(r.heading);
      if (r.sim) await waitFace(page, r.sim);
      // Images chargées
      const broken = await page.locator('img').evaluateAll((imgs) => (imgs as HTMLImageElement[]).filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.src));
      expect(broken).toEqual([]);
      expect(failed).toEqual([]);
      expect(errors).toEqual([]);
    });
  }

  test('barre de navigation commune et lien actif', async ({ page }) => {
    await page.goto('#/');
    const nav = page.getByRole('navigation', { name: 'Navigation principale' });
    for (const [label, url] of [['Garmin Forerunner 265', /#\/garmin-forerunner-265$/], ['COROS PACE 4', /#\/coros-pace-4$/], ['Comparateur', /#\/comparateur$/], ['Accueil', /#\/$/]] as const) {
      await nav.getByRole('link', { name: label }).click();
      await expect(page).toHaveURL(url);
      await expect(nav.getByRole('link', { name: label })).toHaveClass(/is-active/);
    }
  });

  test('accueil : cartes produits, accès aux simulateurs et retour', async ({ page }) => {
    await page.goto('#/');
    await expect(page.getByText('Explore. Test. Compare. Before you buy.').first()).toBeVisible();
    await page.getByTestId('card-garmin').getByRole('link', { name: 'Lancer le simulateur' }).click();
    await expect(page).toHaveURL(/#\/garmin-forerunner-265$/);
    await waitFace(page, 'garmin');
    await page.getByRole('link', { name: 'Accueil' }).first().click();
    await page.getByTestId('card-coros').getByRole('link', { name: 'Lancer le simulateur' }).click();
    await expect(page).toHaveURL(/#\/coros-pace-4$/);
    await waitFace(page, 'coros');
    // Bouton retour vers l'accueil depuis le simulateur
    await page.locator('.page-head__back').click();
    await expect(page).toHaveURL(/#\/$/);
    await page.getByRole('link', { name: 'Ouvrir le comparateur' }).click();
    await expect(page).toHaveURL(/#\/comparateur$/);
  });

  test('page inconnue et alias courts', async ({ page }) => {
    await page.goto('#/nimporte-quoi');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Cette page n’existe pas');
    await page.goto('#/garmin');
    await expect(page).toHaveURL(/#\/garmin-forerunner-265$/);
  });

  test('le simulateur garde son interface d’origine (styles du site non appliqués)', async ({ page }) => {
    await page.goto('#/garmin-forerunner-265');
    await waitFace(page, 'garmin');
    const font = await frame(page, 'garmin').locator('body').evaluate((b) => getComputedStyle(b).fontFamily);
    expect(font).toContain('Roboto');
    await page.goto('#/coros-pace-4');
    await waitFace(page, 'coros');
    const cfont = await frame(page, 'coros').locator('body').evaluate((b) => getComputedStyle(b).fontFamily);
    expect(cfont).toContain('Barlow');
    await expect(frame(page, 'coros').locator('.top h1')).toHaveText('Simulateur COROS PACE 4');
  });

  test('les simulateurs restent utilisables seuls (plein écran)', async ({ page }) => {
    await page.goto('simulators/garmin/index.html');
    await expect(page.locator('#scr')).toContainText('%', { timeout: 20_000 });
    await expect(page.locator('html')).not.toHaveClass(/wx-compare/);
    await page.goto('simulators/coros/index.html');
    await expect(page.locator('#sc')).toContainText('%');
  });
});
