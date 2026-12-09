import { useEffect, useState, useSyncExternalStore } from 'react'

// 1) Un state qui survit au rechargement de la page.
function useLocalStorage<T>(cle: string, initial: T) {
  const [valeur, setValeur] = useState<T>(() => {
    const brut = localStorage.getItem(cle)
    return brut !== null ? (JSON.parse(brut) as T) : initial
  })
  useEffect(() => {
    localStorage.setItem(cle, JSON.stringify(valeur))
  }, [cle, valeur])
  return [valeur, setValeur] as const
}

// 2) Savoir si l'appareil est en ligne : la base d'une PWA offline-first !
// useSyncExternalStore s'abonne à une source externe et relit sa valeur.
function sAbonner(rappel: () => void) {
  window.addEventListener('online', rappel)
  window.addEventListener('offline', rappel)
  return () => {
    window.removeEventListener('online', rappel)
    window.removeEventListener('offline', rappel)
  }
}
function useEnLigne() {
  return useSyncExternalStore(sAbonner, () => navigator.onLine)
}

// 3) Retarder une valeur (pour éviter une requête à chaque frappe).
function useDebounce<T>(valeur: T, delai = 400) {
  const [retardee, setRetardee] = useState(valeur)
  useEffect(() => {
    const t = setTimeout(() => setRetardee(valeur), delai)
    return () => clearTimeout(t)
  }, [valeur, delai])
  return retardee
}

export default function HooksPersonnalises() {
  const [pseudo, setPseudo] = useLocalStorage('demo-pseudo', '')
  const enLigne = useEnLigne()
  const pseudoStable = useDebounce(pseudo)

  return (
    <div>
      <p>
        Réseau : <strong>{enLigne ? '🟢 en ligne' : '🔴 hors ligne'}</strong>
      </p>
      <p style={{ fontSize: 13 }}>
        Astuce : dans les outils de développement (onglet Réseau), choisis « Hors ligne » pour tester.
      </p>
      <label>
        Pseudo (sauvegardé dans localStorage) :{' '}
        <input value={pseudo} onChange={(e) => setPseudo(e.target.value)} />
      </label>
      <p>Valeur « debouncée » (mise à jour 400 ms après la dernière frappe) : {pseudoStable}</p>
      <p style={{ fontSize: 13 }}>Recharge la page : ton pseudo est toujours là.</p>
    </div>
  )
}

// 🧪 Défis
// 1. Crée un hook useCompteur(initial) qui renvoie { valeur, incrementer, decrementer }.
// 2. Crée un hook useTailleFenetre() qui renvoie { largeur, hauteur } et se met à jour au resize.
