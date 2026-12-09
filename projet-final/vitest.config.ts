import { defineConfig } from 'vitest/config'

// Configuration séparée et minimale : les tests portent sur la logique pure
// et sur Dexie (avec fake-indexeddb), sans plugin PWA ni React.
export default defineConfig({
  test: {
    environment: 'node',
    setupFiles: ['fake-indexeddb/auto'],
  },
})
