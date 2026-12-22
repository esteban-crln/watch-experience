import { expect, type FrameLocator, type Locator, type Page } from '@playwright/test';

export type Sim = 'garmin' | 'coros';

/** Contenu d'un simulateur (iframe isolée). */
export const frame = (page: Page, sim: Sim): FrameLocator => page.frameLocator(`iframe[data-sim="${sim}"]`);

/** Zone d'écran de la montre. */
export const screen = (page: Page, sim: Sim): Locator => frame(page, sim).locator(sim === 'garmin' ? '#scr' : '#sc');
export const overlay = (page: Page, sim: Sim): Locator => frame(page, sim).locator('#ovl');

export const text = async (loc: Locator) => (await loc.innerText()).replace(/\s+/g, ' ').trim();

/** Appui sur un bouton physique, court ou long, avec de vrais événements de pointeur. */
export async function hold(page: Page, loc: Locator, ms: number) {
  await loc.scrollIntoViewIfNeeded();
  const b = await loc.boundingBox();
  if (!b) throw new Error('bouton invisible');
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(ms);
  await page.mouse.up();
  await page.waitForTimeout(450);
}

export const G = {
  btn: (page: Page, b: 'light' | 'up' | 'down' | 'start' | 'back') => frame(page, 'garmin').locator(`.hbtn[data-b="${b}"]`),
  press: (page: Page, b: 'light' | 'up' | 'down' | 'start' | 'back') => hold(page, G.btn(page, b), 80),
  long: (page: Page, b: 'light' | 'up' | 'down' | 'start' | 'back') => hold(page, G.btn(page, b), 1100),
};

export const C = {
  btn: (page: Page, b: 'dial' | 'back' | 'act' | 'up' | 'down') =>
    frame(page, 'coros').locator({ dial: '#bDial', back: '#bBack', act: '#bAct', up: '#cUp', down: '#cDown' }[b]),
  press: (page: Page, b: 'dial' | 'back' | 'act' | 'up' | 'down') => hold(page, C.btn(page, b), 80),
  long: (page: Page, b: 'dial' | 'back' | 'act' | 'up' | 'down', ms = 1100) => hold(page, C.btn(page, b), ms),
};

/** Attend le cadran de chaque montre (le simulateur a démarré). */
export async function waitFace(page: Page, sim: Sim) {
  await expect(screen(page, sim)).toContainText('%', { timeout: 20_000 });
}

/** Touche un élément de menu à l'écran (interaction tactile). */
export async function tap(page: Page, sim: Sim, label: string | RegExp) {
  await screen(page, sim).getByText(label).first().click();
  await page.waitForTimeout(450);
}

/** Garmin : lance une course et attend le chrono. */
export async function garminStartRun(page: Page) {
  await G.press(page, 'start');
  await expect(screen(page, 'garmin')).toContainText('Course sur piste');
  await G.press(page, 'start');
  await expect(screen(page, 'garmin')).toContainText('GPS prêt', { timeout: 20_000 });
  await G.press(page, 'start');
  await expect(screen(page, 'garmin')).toContainText('Chrono');
}

/** COROS : lance une course et attend l'écran d'activité. */
export async function corosStartRun(page: Page) {
  await C.press(page, 'dial');
  await tap(page, 'coros', /^Course$/);
  await expect(screen(page, 'coros')).toContainText('Démarrer');
  await expect(screen(page, 'coros')).not.toContainText('GPS…', { timeout: 20_000 });
  await C.press(page, 'dial');
  await expect(frame(page, 'coros').locator('#live')).toContainText('En cours');
}

/** Temps écoulé (s) d'une course, lu sur l'écran Garmin ou le panneau COROS. */
export async function elapsed(page: Page, sim: Sim): Promise<number> {
  if (sim === 'garmin') return readClock(await text(screen(page, 'garmin')), 'Chrono');
  return readClock(await text(frame(page, 'coros').locator('#live')), 'Temps');
}

/** Lit une durée m:ss affichée après un libellé. */
export function readClock(s: string, label: string): number {
  const m = s.match(new RegExp(`${label}\\s*(\\d+):(\\d{2})`));
  return m ? +m[1] * 60 + +m[2] : -1;
}

/** Collecte les erreurs JavaScript de la page et des iframes. */
export function trackErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error' && !/fonts\.(googleapis|gstatic)/.test(m.text())) errors.push(m.text());
  });
  return errors;
}
