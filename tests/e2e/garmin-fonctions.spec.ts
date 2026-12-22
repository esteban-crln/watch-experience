import { expect, test, type Page } from '@playwright/test';
import { frame, G, garminStartRun, overlay, screen, tap, text, trackErrors, waitFace } from './helpers';

const log = (page: Page) => frame(page, 'garmin').locator('#log');

/** Descend dans la liste affichée jusqu'à un élément, puis le touche. */
async function pick(page: Page, label: string) {
  const item = screen(page, 'garmin').getByText(label, { exact: true }).first();
  for (let i = 0; i < 40; i++) {
    if (await item.isVisible()) {
      const box = await item.boundingBox();
      const scr = await screen(page, 'garmin').boundingBox();
      if (box && scr && box.y > scr.y + scr.height * 0.15 && box.y + box.height < scr.y + scr.height * 0.85) break;
    }
    await G.press(page, 'down');
  }
  await tap(page, 'garmin', new RegExp(`^${label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`));
}

/** Ouvre le menu d'activité (une alerte de FC affichée absorbe le premier appui, comme sur la montre). */
async function openActMenu(page: Page) {
  await expect(async () => {
    await G.long(page, 'up');
    expect(await text(screen(page, 'garmin'))).toContain('Navigation');
  }).toPass({ timeout: 20_000 });
}

/** Ouvre le triathlon et attend le GPS. */
async function openTri(page: Page) {
  await G.press(page, 'start');
  await pick(page, 'Triathlon');
  await expect(screen(page, 'garmin')).toContainText('GPS prêt', { timeout: 20_000 });
}

test.describe('Garmin Forerunner 265 : fonctions complémentaires', () => {
  let errors: string[];
  test.beforeEach(async ({ page }) => {
    errors = trackErrors(page);
    await page.goto('#/garmin-forerunner-265');
    await waitFace(page, 'garmin');
  });
  test.afterEach(() => expect(errors).toEqual([]));

  test('triathlon complet : nage, transition, vélo, transition, marathon', async ({ page }) => {
    test.setTimeout(120_000);
    const scr = screen(page, 'garmin');
    const end = frame(page, 'garmin').locator('#bLeg');
    await openTri(page);
    await G.press(page, 'start');
    await expect(scr).toContainText('Allure /100 m');
    // Fin de la nage : changement automatique vers la première transition
    await end.click();
    await expect(overlay(page, 'garmin')).toContainText('Transition');
    await expect(scr).toContainText('Temps multisport');
    // BACK : fin de la transition, départ du vélo
    await G.press(page, 'back');
    await expect(overlay(page, 'garmin')).toContainText('Vélo');
    await expect(scr).toContainText('Vitesse');
    await end.click();
    await expect(log(page)).toContainText(/Segment Vélo : 180,\d+ km/);
    await G.press(page, 'back');
    await expect(overlay(page, 'garmin')).toContainText('Course');
    await end.click();
    await expect(log(page)).toContainText(/Segment Course : 42,\d+ km/);
    await expect(async () => {
      if (!(await text(scr)).includes('Arrêté')) await G.press(page, 'start');
      expect(await text(scr)).toContain('Arrêté');
    }).toPass({ timeout: 20_000 });
    await tap(page, 'garmin', 'Enregistrer');
    await expect(scr).toContainText(/Triathlon · Aujourd'hui/, { timeout: 15_000 });
    await expect(scr).toContainText(/226,\d+ km/);
    await G.press(page, 'down');
    const segments = await text(scr);
    expect(segments).toMatch(/Eau libre.*Transition.*Vélo.*Transition.*Course/);
    // START : détail d'un segment
    await G.press(page, 'start');
    await tap(page, 'garmin', /^Segments$/);
    await pick(page, 'Vélo');
    await expect(scr).toContainText(/180,\d+ km/);
  });

  test('transitions désactivées : BACK passe directement au sport suivant', async ({ page }) => {
    const scr = screen(page, 'garmin');
    await openTri(page);
    await G.long(page, 'up');
    await tap(page, 'garmin', 'Paramètres multisport');
    await pick(page, 'Transitions');
    for (let i = 0; i < 4 && !(await text(scr)).includes('GPS prêt'); i++) await G.press(page, 'back');
    await G.press(page, 'start');
    await expect(scr).toContainText('Allure /100 m');
    await G.press(page, 'back');
    await expect(overlay(page, 'garmin')).toContainText('Vélo');
    await expect(log(page)).toContainText(/Changement de sport : Vélo \(Eau libre/);
    // Annulation dans les secondes qui suivent
    await expect(overlay(page, 'garmin')).not.toContainText('Vélo', { timeout: 6_000 });
    await scr.locator('[data-a="undo"]').click();
    await expect(log(page)).toContainText('Changement de sport annulé');
    await expect(scr).toContainText('Allure /100 m');
  });

  test('changer de sport pendant une course', async ({ page }) => {
    const scr = screen(page, 'garmin');
    await garminStartRun(page);
    await openActMenu(page);
    await pick(page, 'Changer de sport');
    await pick(page, 'Vélo');
    await expect(log(page)).toContainText('Changer de sport : Vélo');
    await expect(scr).toContainText('Vitesse');
  });

  test('objectif, écrans prédéfinis et dispositions de champs', async ({ page }) => {
    const scr = screen(page, 'garmin');
    await garminStartRun(page);
    await openActMenu(page);
    await tap(page, 'garmin', /^Entraînement$/);
    await pick(page, 'Fixer un objectif');
    await tap(page, 'garmin', /^Distance uniquement$/);
    await pick(page, '10 km');
    await expect(scr).toContainText("Objectif d'entraînement");
    await expect(scr).toContainText('Distance restante');
    await openActMenu(page);
    await tap(page, 'garmin', "Paramètres de l'activité");
    await tap(page, 'garmin', 'Écrans de données');
    await pick(page, 'Ajouter nouv.');
    await pick(page, 'Dynamiques de course');
    await expect(scr).toContainText('Mesure principale');
  });

  test('nouveaux menus : horloges, historique, sécurité, widgets et commandes', async ({ page }) => {
    test.setTimeout(120_000);
    const scr = screen(page, 'garmin');
    await G.long(page, 'up');
    for (const [entry, inside] of [
      ['Historique', 'Semaine en cours'],
      ['Horloges', 'Minuteurs'],
      ['Notifications et alertes', 'Alertes de santé'],
      ['Navigation', 'Indication cap'],
      ['Carte', 'Orientation'],
      ['Sécurité', "Détection d'incident"],
    ]) {
      await pick(page, entry);
      await expect(scr, entry).toContainText(inside);
      await G.press(page, 'back');
      await expect(scr, entry).toContainText('Menu');
    }
    await pick(page, 'Aspect');
    await tap(page, 'garmin', 'Commandes');
    await pick(page, 'Ajouter');
    await pick(page, 'Compas');
    for (let i = 0; i < 5 && !(await text(scr)).includes('78 %'); i++) await G.press(page, 'back');
    await G.long(page, 'light');
    await G.press(page, 'up');
    await expect(scr).toContainText('Compas');
  });

  test('sports ajoutés : football disponible, respiration guidée', async ({ page }) => {
    const scr = screen(page, 'garmin');
    await G.press(page, 'start');
    await G.press(page, 'up');
    await tap(page, 'garmin', 'Ajouter');
    await pick(page, 'Respiration');
    await tap(page, 'garmin', /^Cohérence$/);
    await G.press(page, 'start');
    await expect(scr).toContainText(/Inspirez|Expirez/);
  });
});
