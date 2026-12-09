import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// Tests du contenu du cours : structure des leçons, cohérence des quiz,
// et rendu de chaque exemple dans un DOM simulé (jsdom).
export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['fake-indexeddb/auto', './tests/setup.ts'],
    include: ['tests/**/*.test.{ts,tsx}'],
  },
})
