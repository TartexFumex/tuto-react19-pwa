import { useState, type FormEvent } from 'react'
import { beforeEach, describe, expect, it, LanceurDeTests, render, screen, userEvent, vi, type Mock } from '../../mini-vitest.tsx'

interface Donnees {
  email: string
  motDePasse: string
}

// Le composant testé : il ne sait pas ce qui se passe après l'envoi, il appelle onSubmit.
function Inscription({ onSubmit }: { onSubmit: (d: Donnees) => void }) {
  const [erreur, setErreur] = useState<string | null>(null)
  const [accepte, setAccepte] = useState(false)

  function envoyer(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const email = String(form.get('email'))
    const motDePasse = String(form.get('motDePasse'))
    if (!email.includes('@')) return setErreur('Cette adresse e-mail semble incomplète.')
    if (motDePasse.length < 8) return setErreur('Le mot de passe doit faire au moins 8 caractères.')
    setErreur(null)
    onSubmit({ email, motDePasse })
  }

  return (
    <form onSubmit={envoyer} noValidate className="grid max-w-sm gap-2">
      <label className="grid">
        E-mail
        <input name="email" type="email" aria-invalid={erreur?.includes('e-mail') || undefined} />
      </label>
      <label className="grid">
        Mot de passe
        <input name="motDePasse" type="password" />
      </label>
      <label className="flex items-center gap-2">
        <input type="checkbox" checked={accepte} onChange={(e) => setAccepte(e.target.checked)} />
        J'accepte les conditions
      </label>
      {erreur && <p role="alert">{erreur}</p>}
      <button disabled={!accepte}>Créer mon compte</button>
    </form>
  )
}

function tests() {
  describe('<Inscription />', () => {
    let onSubmit: Mock<(d: Donnees) => void>
    beforeEach(() => {
      onSubmit = vi.fn()
    })

    it('bloque l’envoi tant que les conditions ne sont pas acceptées', async () => {
      const user = userEvent.setup()
      render(<Inscription onSubmit={onSubmit} />)
      const bouton = screen.getByRole('button', { name: 'Créer mon compte' })
      expect(bouton).toBeDisabled()
      await user.click(screen.getByRole('checkbox', { name: /conditions/ }))
      expect(bouton).toBeEnabled()
    })

    it('affiche une erreur pour un e-mail invalide, sans appeler onSubmit', async () => {
      const user = userEvent.setup()
      render(<Inscription onSubmit={onSubmit} />)
      await user.type(screen.getByLabelText('E-mail'), 'ada.exemple.fr')
      await user.type(screen.getByLabelText('Mot de passe'), 'motdepasse')
      await user.click(screen.getByRole('checkbox', { name: /conditions/ }))
      await user.click(screen.getByRole('button', { name: 'Créer mon compte' }))

      expect(screen.getByRole('alert')).toHaveTextContent('semble incomplète')
      expect(screen.getByLabelText('E-mail')).toHaveAttribute('aria-invalid', 'true')
      expect(onSubmit).not.toHaveBeenCalled()
    })

    it('envoie les données quand tout est correct', async () => {
      const user = userEvent.setup()
      render(<Inscription onSubmit={onSubmit} />)
      await user.click(screen.getByRole('checkbox', { name: /conditions/ }))
      await user.type(screen.getByLabelText('E-mail'), 'ada@exemple.fr')
      await user.type(screen.getByLabelText('Mot de passe'), 'lovelace1815{Enter}') // Entrée dans un champ envoie le formulaire

      expect(onSubmit).toHaveBeenCalledTimes(1)
      expect(onSubmit).toHaveBeenCalledWith({ email: 'ada@exemple.fr', motDePasse: 'lovelace1815' })
      expect(screen.queryByRole('alert')).toBeNull()
    })
  })
}

export default function TesterUnFormulaire() {
  const [envoye, setEnvoye] = useState<string | null>(null)
  return (
    <div>
      <Inscription onSubmit={(d) => setEnvoye(d.email)} />
      {envoye && <p>✅ Compte créé pour {envoye}</p>}
      <LanceurDeTests titre="Inscription.test.tsx" tests={tests} />
    </div>
  )
}

// 🧪 Défis
// 1. Retire le texte du <label> « Mot de passe » (en le remplaçant par un placeholder) : que dit le test ?
// 2. Ajoute une vérification : le mot de passe doit contenir un chiffre. Test d'abord !
// 3. Après une erreur, le focus devrait aller sur le champ fautif. Écris le test avec toHaveFocus(), puis implémente-le.
