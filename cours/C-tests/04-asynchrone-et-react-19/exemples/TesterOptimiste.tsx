import { startTransition, useOptimistic, useState } from 'react'
import { describe, expect, it, LanceurDeTests, render, screen, userEvent, vi, waitFor } from '../../mini-vitest.tsx'

// Le composant testé : un « J'aime » optimiste.
function BoutonJaime({ envoyer }: { envoyer: (aime: boolean) => Promise<void> }) {
  const [aime, setAime] = useState(false)
  const [erreur, setErreur] = useState<string | null>(null)
  const [aimeOptimiste, setAimeOptimiste] = useOptimistic(aime)

  function basculer() {
    const voulu = !aimeOptimiste
    setErreur(null)
    startTransition(async () => {
      setAimeOptimiste(voulu) // affiché tout de suite
      try {
        await envoyer(voulu)
        startTransition(() => setAime(voulu)) // confirmé par le serveur
      } catch {
        setErreur('Pas de réseau : ton « j’aime » n’a pas été enregistré.')
      } // en cas d'échec, la transition se termine et la valeur optimiste disparaît
    })
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button aria-pressed={aimeOptimiste} onClick={basculer}>
        {aimeOptimiste ? '❤️' : '🤍'} J'aime
      </button>
      {erreur && <p role="alert">{erreur}</p>}
    </div>
  )
}

function tests() {
  describe('<BoutonJaime /> (useOptimistic)', () => {
    it('affiche le « j’aime » immédiatement, avant la réponse du serveur', async () => {
      const user = userEvent.setup()
      const { promise, resolve } = Promise.withResolvers<void>()
      render(<BoutonJaime envoyer={vi.fn(() => promise)} />)

      await user.click(screen.getByRole('button', { name: /J'aime/ }))
      // Le serveur n'a pas encore répondu…
      expect(screen.getByRole('button', { name: /J'aime/ })).toHaveAttribute('aria-pressed', 'true')

      resolve()
      // …et après la réponse, la valeur reste (le vrai state a pris le relais)
      await new Promise((r) => setTimeout(r, 50))
      expect(screen.getByRole('button', { name: /J'aime/ })).toHaveAttribute('aria-pressed', 'true')
    })

    it('revient en arrière et explique pourquoi si le serveur échoue', async () => {
      const user = userEvent.setup()
      const { promise, reject } = Promise.withResolvers<void>()
      render(<BoutonJaime envoyer={vi.fn(() => promise)} />)

      await user.click(screen.getByRole('button', { name: /J'aime/ }))
      expect(screen.getByRole('button', { name: /J'aime/ })).toHaveAttribute('aria-pressed', 'true')

      reject(new Error('hors ligne'))
      expect(await screen.findByRole('alert')).toHaveTextContent('Pas de réseau')
      // La valeur optimiste disparaît à la fin de la transition, un rendu plus tard : on attend.
      await waitFor(() => expect(screen.getByRole('button', { name: /J'aime/ })).toHaveAttribute('aria-pressed', 'false'))
    })
  })
}

export default function TesterOptimiste() {
  const [panne, setPanne] = useState(false)
  const envoyer = (_aime: boolean) =>
    new Promise<void>((ok, ko) => setTimeout(() => (panne ? ko(new Error('hors ligne')) : ok()), 1200))
  return (
    <div>
      <BoutonJaime envoyer={envoyer} />
      <label className="mt-2 flex items-center gap-2 text-sm">
        <input type="checkbox" checked={panne} onChange={(e) => setPanne(e.target.checked)} />
        Simuler une panne du serveur (le cœur revient en arrière après 1,2 s)
      </label>
      <LanceurDeTests titre="BoutonJaime.test.tsx" tests={tests} />
    </div>
  )
}

// 🧪 Défis
// 1. Remplace useOptimistic par un simple useState mis à jour après la réponse : quel test échoue ?
// 2. Ajoute un test : un double clic rapide (aime puis n'aime plus) doit finir sur « pas aimé ».
// 3. Le message d'erreur devrait disparaître au clic suivant. Le code le fait-il ? Écris le test.
