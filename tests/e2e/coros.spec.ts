import { expect, test } from '@playwright/test';
import { C, corosStartRun, elapsed, frame, overlay, screen, tap, text, trackErrors, waitFace } from './helpers';

test.describe('COROS PACE 4 (page du simulateur)', () => {
  let errors: string[];
  test.beforeEach(async ({ page }) => {
    errors = trackErrors(page);
    await page.goto('#/coros-pace-4');
    await waitFace(page, 'coros');
  });
  test.afterEach(() => expect(errors).toEqual([]));

  test('molette, bouton Retour/Tour, bouton Action et boutons d’aide', async ({ page }) => {
    const scr = screen(page, 'coros');
    // Rotation de la molette (boutons sous la montre) : widgets
    await C.press(page, 'down');
    await expect(scr).toContainText('Activité quotidienne');
    await C.press(page, 'up');
    await expect(scr).toContainText('78%');
    await C.press(page, 'up');
    await expect(scr).not.toContainText('78%');
    await C.press(page, 'down');
    // Molette de la souris sur la couronne
    await C.btn(page, 'dial').hover();
    await page.mouse.wheel(0, 120);
    await page.waitForTimeout(500);
    await expect(scr).not.toContainText('78%');
    await C.press(page, 'back');
    await expect(scr).toContainText('78%');
    // Appui molette : liste des activités
    await C.press(page, 'dial');
    await expect(scr).toContainText('Course sur piste');
    await C.press(page, 'back');
    // Action : centre de contrôle
    await C.press(page, 'act');
    await expect(scr).toContainText(/Mode\s*Quotidien/);
    await C.press(page, 'back');
    // Retour maintenu : boîte à outils
    await C.long(page, 'back');
    await expect(scr).toContainText('Boîte à outils');
    await expect(frame(page, 'coros').locator('.tbx .ti[aria-label="Chronomètre"]')).toBeVisible();
    await C.press(page, 'back');
    await expect(scr).toContainText('78%');
    // Boutons d'aide sous la montre
    for (const id of ['#cPress', '#cBack', '#cAct']) await expect(frame(page, 'coros').locator(id)).toBeVisible();
  });

  test('widgets : chaque widget s’ouvre en détail', async ({ page }) => {
    const scr = screen(page, 'coros');
    const seen = new Set<string>();
    for (let i = 0; i < 18; i++) {
      await C.press(page, 'down');
      const title = (await text(scr)).split(' ').slice(0, 2).join(' ');
      seen.add(title);
    }
    expect(seen.size).toBeGreaterThan(8);
    // Détail d'un widget d'analyse
    await C.press(page, 'back');
    await C.press(page, 'down');
    await C.press(page, 'down');
    const before = await text(scr);
    await C.press(page, 'dial');
    expect(await text(scr)).not.toEqual(before);
  });

  test('boîte à outils et système : chaque entrée s’ouvre', async ({ page }) => {
    const scr = screen(page, 'coros');
    const f = frame(page, 'coros');
    // Boîte à outils PACE 4 : anneau d'icônes ; on tourne la molette jusqu'à voir l'outil, puis on le touche
    const pick = async (name: string) => {
      const icon = f.locator(`.tbx .ti[aria-label="${name}"]`);
      for (let i = 0; i < 20 && !(await icon.count()); i++) await C.press(page, 'down');
      await icon.click();
      await page.waitForTimeout(450);
    };
    await C.long(page, 'back');
    const tools = ['Lampe torche', 'Alarme', 'Boussole', 'Chronomètre', 'Minuteur', 'Batterie', 'Système'];
    for (const tool of tools) {
      await pick(tool);
      await expect(f.locator('.tbx'), tool).toHaveCount(0);
      for (let i = 0; i < 3 && !(await text(scr)).includes('Boîte à outils'); i++) await C.press(page, 'back');
      if (!(await text(scr)).includes('Boîte à outils')) await C.long(page, 'back');
      await expect(scr, tool).toContainText('Boîte à outils');
    }
    await pick('Système');
    await expect(scr).toContainText(/Plus de réglages|Affichage|Luminosité/);
  });

  test('alertes cardiaques : chemin réel et déclenchement hors plage', async ({ page }) => {
    const scr = screen(page, 'coros');
    // Chemin réel : appui molette › Course › Alertes d'activité › Fréquence cardiaque
    await C.press(page, 'dial');
    await tap(page, 'coros', /^Course$/);
    await tap(page, 'coros', "Alertes d'activité");
    await expect(scr).toContainText('145–155 bpm');
    await tap(page, 'coros', /^Fréquence cardiaque$/);
    await expect(scr).toContainText('Alerte FC');
    await expect(scr).toContainText(/Limite basse\s*145\s*bpm/);
    await expect(scr).toContainText(/Limite haute\s*155\s*bpm/);
    // Retour au cadran puis départ de la course réglée
    for (let i = 0; i < 5 && !(await text(scr)).includes('78%'); i++) await C.press(page, 'back');
    await corosStartRun(page);
    // Panneau de simulation : FC au-dessus de la plage
    await frame(page, 'coros').locator('#p-sim button[data-hr="156"]').click();
    await expect(overlay(page, 'coros')).toContainText('FC trop élevée', { timeout: 15_000 });
    await expect(overlay(page, 'coros')).toContainText('Plage 145–155 bpm');
    // FC sous la plage
    await page.waitForTimeout(4000);
    await frame(page, 'coros').locator('#p-sim button[data-hr="140"]').click();
    await expect(overlay(page, 'coros')).toContainText('FC trop basse', { timeout: 15_000 });
  });

  test('pages de données : modification dans l’app COROS puis affichage en course', async ({ page }) => {
    const f = frame(page, 'coros');
    await f.getByRole('tab', { name: 'App COROS' }).click();
    await expect(f.locator('#p-app')).toContainText('Pages de données');
    await f.locator('#f0').selectOption({ label: 'Altitude' });
    await f.getByRole('tab', { name: 'Simulateur' }).click();
    await corosStartRun(page);
    // Première page : le champ 1 affiche maintenant l'altitude (en mètres) au lieu du temps
    await C.press(page, 'down');
    await C.press(page, 'up');
    await expect(screen(page, 'coros')).toContainText('Altitude');
    await expect(screen(page, 'coros')).not.toContainText('Temps');
  });

  test('course : pages, tour, pause, reprise, fin et résumé', async ({ page }) => {
    const scr = screen(page, 'coros');
    await corosStartRun(page);
    await page.waitForTimeout(5000);
    expect(await elapsed(page, 'coros')).toBeGreaterThan(0);
    const seen: string[] = [];
    for (let i = 0; i < 4; i++) {
      await C.press(page, 'down');
      seen.push(await text(scr));
    }
    const all = seen.join(' | ');
    for (const field of ['Temps', 'Distance', 'Allure', 'FC', 'Allure moy.', 'Allure tour', 'Cadence', 'Zone FC', 'Puissance', 'Dénivelé', 'Altitude']) {
      expect(all, field).toContain(field);
    }
    // Tour manuel
    await C.press(page, 'back');
    await expect(overlay(page, 'coros')).toContainText(/Tour|\/km/);
    await page.waitForTimeout(2500);
    // Pause, reprise (un premier appui peut fermer l'écran de tour)
    for (let i = 0; i < 3 && !(await text(scr)).includes('En pause'); i++) await C.press(page, 'dial');
    await expect(scr).toContainText('En pause');
    await tap(page, 'coros', /^Reprendre$/);
    await expect(scr).not.toContainText('En pause');
    // Fin : pause › Terminer › maintenir la molette 3 s
    for (let i = 0; i < 3 && !(await text(scr)).includes('En pause'); i++) await C.press(page, 'dial');
    await expect(scr).toContainText('Terminer');
    await tap(page, 'coros', /^Terminer$/);
    await C.long(page, 'dial', 3400);
    await expect(scr).toContainText(/Enregistrement|Course ·/);
    await expect(scr).toContainText('FC moy.', { timeout: 10_000 });
  });

  test('panneau : onglets, notification, réinitialisation', async ({ page }) => {
    const f = frame(page, 'coros');
    await f.getByRole('tab', { name: 'Guide' }).click();
    await expect(f.locator('#p-gd')).toContainText('Chemins utiles');
    await f.getByRole('tab', { name: 'Simulateur' }).click();
    await f.locator('#bNotif').click();
    await page.waitForTimeout(600);
    await f.locator('#bReset').click();
    await f.locator('#bReset').click();
    await expect(f.locator('#toastp')).toContainText('Simulation réinitialisée');
  });
});
