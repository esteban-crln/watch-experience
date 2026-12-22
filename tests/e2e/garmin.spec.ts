import { expect, test } from '@playwright/test';
import { frame, G, garminStartRun, overlay, readClock, screen, tap, text, trackErrors, waitFace } from './helpers';

test.describe('Garmin Forerunner 265 (page du simulateur)', () => {
  let errors: string[];
  test.beforeEach(async ({ page }) => {
    errors = trackErrors(page);
    await page.goto('#/garmin-forerunner-265');
    await waitFace(page, 'garmin');
  });
  test.afterEach(() => expect(errors).toEqual([]));

  test('les cinq boutons physiques, appuis courts et longs', async ({ page }) => {
    const scr = screen(page, 'garmin');
    const face = await text(scr);
    expect(face).toMatch(/78 %/);

    // UP / DOWN : résumés de widgets
    await G.press(page, 'down');
    await expect(scr).toContainText('Rapport matinal');
    await G.press(page, 'up');
    await expect(scr).toContainText('78 %');
    // START : liste des activités, BACK : retour au cadran
    await G.press(page, 'start');
    await expect(scr).toContainText('Course sur piste');
    await G.press(page, 'back');
    await expect(scr).toContainText('78 %');
    // UP maintenu : menu principal
    await G.long(page, 'up');
    await expect(scr).toContainText('Menu');
    await G.press(page, 'back');
    // LIGHT maintenu : menu des commandes
    await G.long(page, 'light');
    await expect(scr).toContainText('Ne pas déranger');
    await G.press(page, 'back');
    // DOWN maintenu : commandes musicales
    await G.long(page, 'down');
    await expect(scr).toContainText('Mes fichiers');
    await G.press(page, 'back');
    await expect(scr).toContainText('78 %');
    // LIGHT : éteint puis rallume l'écran
    const off = frame(page, 'garmin').locator('#off');
    await G.press(page, 'light');
    await expect(off).toHaveClass(/on/);
    await G.press(page, 'light');
    await expect(off).not.toHaveClass(/on/);
  });

  test('le menu principal : chaque entrée s’ouvre et se referme', async ({ page }) => {
    const scr = screen(page, 'garmin');
    await G.long(page, 'up');
    await expect(scr).toContainText('Menu');
    const entries = ['Cadran de montre', 'Activités et applications', 'Aspect', 'Profil utilisateur', 'Santé et bien-être', 'Musique', 'Connectivité', 'Capteurs et accessoires', "Gestionnaire de l'alimentation", 'Système'];
    for (const entry of entries) {
      for (let i = 0; i < 12 && !(await scr.getByText(entry, { exact: false }).first().isVisible()); i++) await G.press(page, 'down');
      await tap(page, 'garmin', entry);
      const inside = await text(scr);
      expect(inside, entry).not.toMatch(/^Menu Cadran de montre/);
      await G.press(page, 'back');
      await expect(scr, entry).toContainText('Menu');
    }
  });

  test('sous-menus profonds : profil, zones de FC et système', async ({ page }) => {
    const scr = screen(page, 'garmin');
    await G.long(page, 'up');
    for (let i = 0; i < 3; i++) await G.press(page, 'down');
    await tap(page, 'garmin', 'Profil utilisateur');
    await expect(scr).toContainText('Profil utilisateur');
    for (let i = 0; i < 3; i++) await G.press(page, 'down');
    await tap(page, 'garmin', 'Zones de fréquence cardiaque');
    await expect(scr).not.toContainText('Année de naissance');
    expect((await text(scr)).length).toBeGreaterThan(10);
    for (let i = 0; i < 4 && !(await text(scr)).startsWith('Menu'); i++) await G.press(page, 'back');
    await expect(scr).toContainText('Menu');
    for (let i = 0; i < 12 && !(await scr.getByText('Système', { exact: true }).first().isVisible()); i++) await G.press(page, 'down');
    await tap(page, 'garmin', 'Système');
    await expect(scr).toContainText('Système');
  });

  test('alertes cardiaques : réglage 145–155 bpm et déclenchement en course', async ({ page }) => {
    const scr = screen(page, 'garmin');
    const f = frame(page, 'garmin');
    // Chemin réel : START › Course › maintenir UP › Paramètres de l'activité › Alarmes › Fréquence cardiaque
    await G.press(page, 'start');
    await G.press(page, 'start');
    await G.long(page, 'up');
    await tap(page, 'garmin', "Paramètres de l'activité");
    await tap(page, 'garmin', 'Alarmes');
    await expect(scr).toContainText('Basse 145 bpm');
    await expect(scr).toContainText('Haute 155 bpm');
    await tap(page, 'garmin', 'Fréquence cardiaque');
    await expect(scr).toContainText('Alarme haute');
    for (let i = 0; i < 5 && !(await text(scr)).includes('GPS'); i++) await G.press(page, 'back');
    await expect(scr).toContainText('GPS prêt', { timeout: 20_000 });
    await G.press(page, 'start');
    await expect(scr).toContainText('Chrono');
    // Intensité maximale et vitesse ×20 : la FC dépasse 155 bpm
    await f.locator('#int').fill('25');
    await f.locator('#mult button[data-m="20"]').click();
    await expect(overlay(page, 'garmin')).toContainText(/Fréquence cardiaque (élevée|basse)/, { timeout: 30_000 });
    await expect(overlay(page, 'garmin')).toContainText('Fréquence cardiaque élevée', { timeout: 40_000 });
    await expect(f.locator('#log')).toContainText('Alerte : Fréquence cardiaque élevée');
  });

  test('pages de données, circuit, pause, reprise et enregistrement', async ({ page }) => {
    const scr = screen(page, 'garmin');
    await garminStartRun(page);
    await page.waitForTimeout(2500);
    const t1 = readClock(await text(scr), 'Chrono');
    expect(t1).toBeGreaterThan(0);
    // Les quatre pages de données
    const seen = new Set<string>();
    for (let i = 0; i < 5; i++) {
      seen.add(await text(scr));
      await G.press(page, 'down');
    }
    const all = [...seen].join(' | ');
    for (const field of ['Distance', 'Allure', 'Fréquence cardiaque', 'Allure moy.', 'Chrono circuit', 'Zone FC', 'Cadence', 'Puissance', 'Précision GPS', 'Altitude']) {
      expect(all, field).toContain(field);
    }
    // Circuit manuel
    await G.press(page, 'back');
    await expect(frame(page, 'garmin').locator('#log')).toContainText(/Circuit/);
    // Pause
    for (let i = 0; i < 4 && !(await text(scr)).includes('Arrêté'); i++) await G.press(page, 'start');
    await expect(scr).toContainText('Reprendre');
    // Reprise puis nouvelle pause
    await tap(page, 'garmin', /^Reprendre$/);
    await expect(scr).not.toContainText('Arrêté');
    for (let i = 0; i < 4 && !(await text(scr)).includes('Arrêté'); i++) await G.press(page, 'start');
    // Enregistrement et résumé
    await tap(page, 'garmin', 'Enregistrer');
    await expect(frame(page, 'garmin').locator('#log')).toContainText('Activité enregistrée');
    await expect(scr).toContainText(/Course · Aujourd'hui/, { timeout: 10_000 });
  });

  test('écrans de données réglables dans les paramètres de course', async ({ page }) => {
    const scr = screen(page, 'garmin');
    await G.press(page, 'start');
    await G.press(page, 'start');
    await G.long(page, 'up');
    await tap(page, 'garmin', "Paramètres de l'activité");
    await expect(scr).toContainText('Écrans de données');
    await tap(page, 'garmin', 'Écrans de données');
    expect((await text(scr)).length).toBeGreaterThan(15);
  });

  test('panneau de simulation : notification, poignet, réinitialisation', async ({ page }) => {
    const f = frame(page, 'garmin');
    await f.locator('#bNotif').click();
    await expect(f.locator('#log')).toContainText(/Notification|Messages|Léa|Calendrier/);
    await f.locator('#bReset').click();
    await f.locator('#bReset').click();
    await expect(f.locator('#log')).toContainText('Simulation réinitialisée');
    await waitFace(page, 'garmin');
  });
});
