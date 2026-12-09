import { useState, useSyncExternalStore } from 'react'
import { act, afterEach, describe, expect, it, LanceurDeTests, render, screen } from '../../mini-vitest.tsx'

// Le hook du projet final (module A-04 / B-06)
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

// Le composant testé : une barre d'état réseau + un bouton qui a besoin du réseau.
function BarreReseau({ enAttente }: { enAttente: number }) {
  const enLigne = useEnLigne()
  return (
    <div className="flex flex-wrap items-center gap-2">
      <p role="status" className={enLigne ? '' : 'font-semibold'}>
        {enLigne ? '🟢 En ligne' : `📴 Hors ligne · ${enAttente} modification${enAttente > 1 ? 's' : ''} gardée${enAttente > 1 ? 's' : ''}`}
      </p>
      <button disabled={!enLigne}>Partager la liste</button>
    </div>
  )
}

// L'outil de test : on remplace navigator.onLine, puis on prévient la page.
function simulerReseau(enLigne: boolean) {
  Object.defineProperty(navigator, 'onLine', { configurable: true, get: () => enLigne })
  window.dispatchEvent(new Event(enLigne ? 'online' : 'offline'))
}
function restaurerReseau() {
  // la vraie propriété est sur Navigator.prototype : supprimer notre copie la fait réapparaître
  Reflect.deleteProperty(navigator, 'onLine')
  window.dispatchEvent(new Event(navigator.onLine ? 'online' : 'offline'))
}

function tests() {
  describe('<BarreReseau />', () => {
    afterEach(restaurerReseau)

    it('rassure quand on passe hors ligne', () => {
      render(<BarreReseau enAttente={2} />)
      act(() => simulerReseau(false))
      expect(screen.getByRole('status')).toHaveTextContent('Hors ligne · 2 modifications gardées')
    })

    it('désactive ce qui a vraiment besoin du réseau, et seulement ça', () => {
      render(<BarreReseau enAttente={0} />)
      act(() => simulerReseau(false))
      expect(screen.getByRole('button', { name: 'Partager la liste' })).toBeDisabled()
      act(() => simulerReseau(true))
      expect(screen.getByRole('button', { name: 'Partager la liste' })).toBeEnabled()
    })

    it('se remet à jour quand le réseau revient', () => {
      render(<BarreReseau enAttente={1} />)
      act(() => simulerReseau(false))
      act(() => simulerReseau(true))
      expect(screen.getByRole('status')).toHaveTextContent('En ligne')
    })
  })
}

export default function SimulerHorsLigne() {
  const [cle, setCle] = useState(0)
  return (
    <div>
      <BarreReseau key={cle} enAttente={3} />
      <p className="text-sm opacity-80">
        Essaie aussi pour de vrai : DevTools › Réseau › « Hors connexion ». <button onClick={() => setCle((c) => c + 1)}>Rafraîchir</button>
      </p>
      <LanceurDeTests titre="BarreReseau.test.tsx" tests={tests} />
    </div>
  )
}

// 🧪 Défis
// 1. Retire act() autour de simulerReseau(false) : le test passe-t-il toujours ? Lis la console.
// 2. Oublie restaurerReseau dans afterEach : que devient la barre en haut de cet exemple après les tests ?
// 3. Teste le singulier : « 1 modification gardée ».
