import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// Tests unitaires et de composants (Vitest). Les tests de bout en bout
// (dossier e2e/) sont lancés à part avec Playwright.
export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'node', // les tests de composants passent en jsdom avec un commentaire en tête de fichier
    setupFiles: ['fake-indexeddb/auto', './src/test-setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
  },
})
