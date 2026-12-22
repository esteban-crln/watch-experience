import { expect, test, type Page } from '@playwright/test';
import { C, corosStartRun, frame, overlay, screen, tap, text, trackErrors, waitFace } from './helpers';

/** Tourne la molette jusqu'à l'élément voulu, puis l'ouvre d'un appui. */
async function pick(page: Page, name: string) {
  const on = frame(page, 'coros').locator('#sc .it.on b');
  for (let i = 0; i < 45 && (await on.innerText()) !== name; i++) await C.press(page, 'down');
  await expect(on).toHaveText(name);
  await C.press(page, 'dial');
}
/** Ouvre l'écran de départ d'un mode de la liste principale, ou rangé dans « Plus ». */
async function openMode(page: Page, name: string, more = false) {
  await C.press(page, 'dial');
  if (more) {
    await C.press(page, 'up');
    await C.press(page, 'dial');
  }
  await pick(page, name);
  await expect(screen(page, 'coros')).toContainText('Démarrer');
}
async function start(page: Page) {
  await expect(screen(page, 'coros')).not.toContainText('GPS…', { timeout: 20_000 });
  const f = frame(page, 'coros');
  for (let i = 0; i < 12 && !(await f.locator('#sc .it.on').innerText()).startsWith('Démarrer'); i++) await C.press(page, 'up');
  await C.press(page, 'dial');
  await expect(f.locator('#live')).toContainText('En cours');
}
/** Pause › Terminer › maintenir la molette 3 s, puis attendre le résumé. */
async function finish(page: Page) {
  await expect(screen(page, 'coros')).toContainText('Terminer');
  await tap(page, 'coros', /^Terminer$/);
  await C.long(page, 'dial', 3400);
  await expect(screen(page, 'coros')).toContainText('FC moy.', { timeout: 10_000 });
}
/** Ferme une alerte ou un écran de tour encore affiché. */
async function clear(page: Page) {
  if (await overlay(page, 'coros').locator('.ov').count()) await C.press(page, 'down');
}

test.describe('COROS PACE 4 : fonctions ajoutées', () => {
  let errors: string[];
  test.beforeEach(async ({ page }) => {
    errors = trackErrors(page);
    await page.goto('#/coros-pace-4');
    await waitFace(page, 'coros');
  });
  test.afterEach(() => expect(errors).toEqual([]));

  test('triathlon : nage, transition, vélo, transition, course, résumé par sport', async ({ page }) => {
    const scr = screen(page, 'coros');
    const live = frame(page, 'coros').locator('#live');
    await openMode(page, 'Triathlon', true);
    await expect(scr).toContainText('Eau libre › Vélo › Course');
    await start(page);
    await expect(live).toContainText('Eau libre');
    await frame(page, 'coros').locator('#sSpd button[data-v="20"]').click();
    await page.waitForTimeout(3000);
    await C.press(page, 'dial');
    await expect(scr).toContainText('Suivant : Vélo');
    await C.press(page, 'dial');
    await expect(scr).toContainText('Transition 1');
    // Retour : transition annulée, on revient à la nage
    await C.press(page, 'back');
    await expect(live).toContainText('Eau libre');
    await C.press(page, 'dial');
    await C.press(page, 'dial');
    await expect(scr).toContainText('Transition 1');
    await C.press(page, 'dial');
    await expect(live).toContainText('Triathlon · Vélo');
    await page.waitForTimeout(3000);
    await clear(page);
    await C.press(page, 'dial');
    await C.press(page, 'dial');
    await expect(scr).toContainText('Transition 2');
    await C.press(page, 'dial');
    await expect(live).toContainText('Triathlon · Course');
    await page.waitForTimeout(3000);
    await clear(page);
    await C.press(page, 'dial');
    await expect(scr).toContainText('En pause');
    await finish(page);
    await expect(scr).toContainText('Transitions');
    for (let i = 0; i < 4; i++) await C.press(page, 'down');
    for (const s of ['Eau libre', 'Transition 1', 'Vélo', 'Transition 2', 'Course']) await expect(scr).toContainText(s);
  });

  test('triathlon personnalisé : piscine à la place de l’eau libre', async ({ page }) => {
    await openMode(page, 'Triathlon', true);
    await pick(page, 'Personnalisé');
    await pick(page, 'Sport 1');
    await pick(page, 'Piscine');
    await C.press(page, 'back');
    await expect(screen(page, 'coros')).toContainText('Piscine › Vélo › Course');
  });

  test('tour manuel annulé avec Retour, tours consultables en pause', async ({ page }) => {
    const scr = screen(page, 'coros');
    await corosStartRun(page);
    await page.waitForTimeout(7000);
    await clear(page);
    await C.press(page, 'back');
    await expect(overlay(page, 'coros')).toContainText('annuler le tour');
    await C.press(page, 'back');
    await expect(frame(page, 'coros').locator('#tst')).toContainText('Tour annulé');
    await C.press(page, 'dial');
    await expect(scr).toContainText('En pause');
    for (let i = 0; i < 3; i++) await C.press(page, 'down');
    await tap(page, 'coros', /^Tours$/);
    await expect(scr).toContainText(/1 · 0:/);
    expect(await text(scr)).not.toMatch(/2 · 0:/);
  });

  test('musculation : zone, série, répétitions et repos', async ({ page }) => {
    const scr = screen(page, 'coros');
    await openMode(page, 'Musculation');
    await start(page);
    await expect(scr).toContainText('Zone musculaire');
    await pick(page, 'Épaules');
    await expect(scr).toContainText('Série 1 · Épaules');
    await page.waitForTimeout(4000);
    await C.press(page, 'back');
    await expect(scr).toContainText('Répétitions');
    await C.press(page, 'dial');
    await expect(scr).toContainText('Repos');
    await C.press(page, 'back');
    await expect(scr).toContainText('Série 2');
  });

  test('widgets Notifications et Activité précédente : la liste s’ouvre', async ({ page }) => {
    const f = frame(page, 'coros');
    for (const [name, inside] of [['Notifications', 'Julie'], ['Activité précédente', '6,42 km']]) {
      for (let i = 0; i < 20 && !(await f.locator('#sc .wc[style*="top"]', { hasText: name }).count()); i++) await C.press(page, 'down');
      await f.locator('#sc .wc', { hasText: name }).click();
      await expect(screen(page, 'coros')).toContainText(inside);
      await C.press(page, 'back');
    }
  });
});
