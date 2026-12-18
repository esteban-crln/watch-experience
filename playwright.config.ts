import { defineConfig, devices } from '@playwright/test';

/**
 * Tests de bout en bout : npm run test:e2e
 * - par défaut, construit le site et le sert avec « vite preview » ;
 * - E2E_BASE_URL=http://localhost:8800/watch-experience/ pour tester une copie servie sous un sous-chemin (comme GitHub Pages) ;
 * - E2E_CHROME_PATH=/chemin/vers/chrome pour utiliser un Chrome précis (sinon le Chrome installé sur la machine).
 */
const external = process.env.E2E_BASE_URL;
const chromePath = process.env.E2E_CHROME_PATH;
const browser = chromePath ? { launchOptions: { executablePath: chromePath } } : { channel: 'chrome' as const };

export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 150_000,
  expect: { timeout: 15_000 },
  fullyParallel: true,
  workers: process.env.CI ? 2 : 4,
  reporter: [['list']],
  use: {
    baseURL: external ?? 'http://localhost:4173/',
    trace: 'retain-on-failure',
    ...browser,
  },
  projects: [
    { name: 'desktop', testIgnore: /mobile\.spec/, use: { viewport: { width: 1440, height: 900 } } },
    { name: 'mobile', testMatch: /mobile\.spec/, use: { ...devices['Pixel 7'], ...browser } },
  ],
  webServer: external
    ? undefined
    : { command: 'npm run build && npx vite preview --port 4173 --strictPort', url: 'http://localhost:4173/', reuseExistingServer: true, timeout: 180_000 },
});
