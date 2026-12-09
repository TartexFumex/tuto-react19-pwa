import { useState } from 'react'
import { describe, expect, it, LanceurDeTests, render, screen, userEvent } from '../../mini-vitest.tsx'

// Le composant testé
function Compteur({ max = 5 }: { max?: number }) {
  const [valeur, setValeur] = useState(0)
  return (
    <div className="flex items-center gap-2">
      <button onClick={() => setValeur((v) => v - 1)} disabled={valeur === 0} aria-label="Retirer un">
        −
      </button>
      <output role="status" aria-label="Quantité" className="min-w-8 text-center text-xl font-bold">
        {valeur}
      </output>
      <button onClick={() => setValeur((v) => v + 1)} disabled={valeur === max} aria-label="Ajouter un">
        +
      </button>
      {valeur === max && <p role="alert">Maximum atteint 🛑</p>}
    </div>
  )
}

function tests() {
  describe('<Compteur />', () => {
    it('démarre à zéro, avec « − » désactivé', () => {
      render(<Compteur />)
      expect(screen.getByRole('status', { name: 'Quantité' })).toHaveTextContent('0')
      expect(screen.getByRole('button', { name: 'Retirer un' })).toBeDisabled()
    })

    it('augmente et diminue au clic', async () => {
      const user = userEvent.setup()
      render(<Compteur />)

      await user.click(screen.getByRole('button', { name: 'Ajouter un' }))
      await user.click(screen.getByRole('button', { name: 'Ajouter un' }))
      await user.click(screen.getByRole('button', { name: 'Retirer un' }))

      expect(screen.getByRole('status')).toHaveTextContent('1')
    })

    it('prévient quand le maximum est atteint', async () => {
      const user = userEvent.setup()
      render(<Compteur max={2} />)
      // queryBy… pour vérifier une absence
      expect(screen.queryByRole('alert')).toBeNull()

      await user.click(screen.getByRole('button', { name: 'Ajouter un' }))
      await user.click(screen.getByRole('button', { name: 'Ajouter un' }))

      expect(screen.getByRole('alert')).toHaveTextContent('Maximum atteint')
      expect(screen.getByRole('button', { name: 'Ajouter un' })).toBeDisabled()
    })

    it('se pilote aussi au clavier', async () => {
      const user = userEvent.setup()
      render(<Compteur />)
      const plus = screen.getByRole('button', { name: 'Ajouter un' })
      plus.focus() // dans un vrai projet : await user.tab() (ici le playground a d'autres éléments focusables)
      expect(plus).toHaveFocus()
      await user.keyboard('{Enter}')
      await user.keyboard(' ') // la barre d'espace active aussi un bouton
      expect(screen.getByRole('status')).toHaveTextContent('2')
    })
  })
}

export default function PremierTestDeComposant() {
  return (
    <div>
      <p className="text-sm opacity-80">Le composant, tel que l'utilisateur le voit :</p>
      <Compteur />
      <LanceurDeTests titre="Compteur.test.tsx" tests={tests} />
    </div>
  )
}

// 🧪 Défis
// 1. Retire aria-label="Ajouter un" du bouton « + » : quels tests échouent ? Que comprendrait un lecteur d'écran ?
// 2. Ajoute un bouton « Remettre à zéro » et son test.
// 3. Teste que « − » redevient désactivé quand on revient à zéro au clavier.
