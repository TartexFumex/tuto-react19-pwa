import { Suspense, use, useEffect, useState } from 'react'
import { act, describe, expect, it, LanceurDeTests, render, screen, userEvent, vi, waitFor } from '../../mini-vitest.tsx'

interface Profil {
  nom: string
  ville: string
}
const ADA: Profil = { nom: 'Ada Lovelace', ville: 'Londres' }

// Version 1 : chargement « classique » avec un effet, une erreur et un bouton Réessayer.
function CarteProfil({ charger }: { charger: () => Promise<Profil> }) {
  const [etat, setEtat] = useState<{ type: 'chargement' } | { type: 'ok'; profil: Profil } | { type: 'erreur' }>({ type: 'chargement' })
  const [essai, setEssai] = useState(0)

  useEffect(() => {
    let annule = false
    setEtat({ type: 'chargement' })
    charger()
      .then((profil) => !annule && setEtat({ type: 'ok', profil }))
      .catch(() => !annule && setEtat({ type: 'erreur' }))
    return () => {
      annule = true
    }
  }, [charger, essai])

  if (etat.type === 'chargement') return <p>Chargement…</p>
  if (etat.type === 'erreur')
    return (
      <p role="alert">
        Impossible de charger le profil. <button onClick={() => setEssai((n) => n + 1)}>Réessayer</button>
      </p>
    )
  return (
    <article>
      <h3>{etat.profil.nom}</h3>
      <p>📍 {etat.profil.ville}</p>
    </article>
  )
}

// Version 2 : React 19, la promesse est lue avec use() sous un <Suspense>.
function ProfilSuspense({ promesse }: { promesse: Promise<Profil> }) {
  const profil = use(promesse)
  return <h3>{profil.nom}</h3>
}

function tests() {
  describe('<CarteProfil />', () => {
    it('affiche le chargement, puis le profil', async () => {
      render(<CarteProfil charger={vi.fn().mockResolvedValue(ADA)} />)
      expect(screen.getByText('Chargement…')).toBeInTheDocument()
      // findBy… attend que l'élément apparaisse
      expect(await screen.findByRole('heading', { name: 'Ada Lovelace' })).toBeInTheDocument()
      expect(screen.queryByText('Chargement…')).toBeNull()
    })

    it('affiche une erreur utile quand le serveur est en panne', async () => {
      render(<CarteProfil charger={vi.fn().mockRejectedValue(new Error('500'))} />)
      expect(await screen.findByRole('alert')).toHaveTextContent('Impossible de charger')
    })

    it('réessaie après une panne', async () => {
      const user = userEvent.setup()
      // 1er appel : panne. 2e appel : succès.
      let appels = 0
      const charger = vi.fn(() => (++appels === 1 ? Promise.reject(new Error('réseau')) : Promise.resolve(ADA)))
      render(<CarteProfil charger={charger} />)

      await user.click(await screen.findByRole('button', { name: 'Réessayer' }))

      expect(await screen.findByRole('heading', { name: 'Ada Lovelace' })).toBeInTheDocument()
      // waitFor réessaie l'assertion jusqu'à ce qu'elle passe
      await waitFor(() => expect(charger).toHaveBeenCalledTimes(2))
    })
  })

  describe('<ProfilSuspense /> avec use()', () => {
    it('montre le fallback de Suspense, puis le contenu', async () => {
      const { promise, resolve } = Promise.withResolvers<Profil>()
      // Un composant qui suspend se rend dans un act() asynchrone (exigence de React 19)
      await act(async () => {
        render(
          <Suspense fallback={<p>Chargement…</p>}>
            <ProfilSuspense promesse={promise} />
          </Suspense>,
        )
      })
      expect(await screen.findByText('Chargement…')).toBeInTheDocument()
      await act(async () => resolve(ADA))
      expect(await screen.findByRole('heading', { name: 'Ada Lovelace' })).toBeInTheDocument()
    })
  })
}

const chargerLentement = () => new Promise<Profil>((ok) => setTimeout(() => ok(ADA), 800))

export default function FindByEtWaitFor() {
  const [cle, setCle] = useState(0)
  return (
    <div>
      <div className="flex items-center gap-3">
        <CarteProfil key={cle} charger={chargerLentement} />
        <button onClick={() => setCle((c) => c + 1)}>Recharger</button>
      </div>
      <LanceurDeTests titre="Profil.test.tsx" tests={tests} />
    </div>
  )
}

// 🧪 Défis
// 1. Remplace « await screen.findByRole » par « screen.getByRole » dans le premier test : pourquoi échoue-t-il ?
// 2. Ajoute un test : le profil ne doit PAS s'afficher si le composant est démonté avant la réponse (pense à unmount()).
// 3. Teste que « Réessayer » relance bien charger, avec toHaveBeenCalledTimes, sans waitFor : est-ce fiable ?
