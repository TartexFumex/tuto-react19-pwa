import { defineConfig, devices } from '@playwright/test'

// Tests de bout en bout : on construit l'application, on la sert avec
// `vite preview` (service worker de production + API de synchro), puis
// Playwright pilote un vrai Chrome.
export default defineConfig({
  testDir: 'e2e',
  fullyParallel: false, // les tests partagent le même serveur de synchro
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: 'http://localhost:4173',
    // Utilise le Chrome installé sur la machine (présent sur les runners GitHub) :
    // pas besoin de télécharger de navigateur.
    channel: 'chrome',
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'ordinateur', use: { ...devices['Desktop Chrome'], channel: 'chrome' } },
    { name: 'mobile', use: { ...devices['Pixel 7'], channel: 'chrome' } },
  ],
  webServer: {
    command: 'npm run build && npm run preview -- --port 4173 --strictPort',
    url: 'http://localhost:4173',
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
})
