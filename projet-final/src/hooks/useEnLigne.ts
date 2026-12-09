import { useSyncExternalStore } from 'react'

function sAbonner(rappel: () => void) {
  window.addEventListener('online', rappel)
  window.addEventListener('offline', rappel)
  return () => {
    window.removeEventListener('online', rappel)
    window.removeEventListener('offline', rappel)
  }
}

/** true si le navigateur pense être en ligne (module A-04). */
export function useEnLigne() {
  return useSyncExternalStore(sAbonner, () => navigator.onLine)
}
