import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, vi } from 'vitest'

// jsdom n'implémente pas certaines API du navigateur utilisées par les exemples :
// on fournit des versions minimales.
afterEach(() => cleanup())

Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    onchange: null,
    dispatchEvent: () => false,
  }),
})

class FauxObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() {
    return []
  }
}
vi.stubGlobal('ResizeObserver', FauxObserver)
vi.stubGlobal('IntersectionObserver', FauxObserver)

Object.defineProperty(navigator, 'storage', {
  value: { estimate: async () => ({ usage: 0, quota: 1e9 }), persisted: async () => false, persist: async () => false },
})

const fauxCache = { put: async () => {}, match: async () => undefined, keys: async () => [], add: async () => {} }
vi.stubGlobal('caches', { open: async () => fauxCache, keys: async () => [], delete: async () => true })

Element.prototype.scrollTo ??= () => {}
