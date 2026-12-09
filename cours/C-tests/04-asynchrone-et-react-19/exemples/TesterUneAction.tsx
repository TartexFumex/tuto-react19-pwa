import { useActionState } from 'react'
import { useFormStatus } from 'react-dom'
import { describe, expect, it, LanceurDeTests, render, screen, userEvent, vi } from '../../mini-vitest.tsx'

type Etat = { message: string | null; erreur: string | null }

function BoutonEnvoyer() {
  const { pending } = useFormStatus()
  return <button disabled={pending}>{pending ? 'Envoi…' : 'Ajouter'}</button>
}

// Le composant testé : un formulaire React 19 avec une Action.
function AjoutArticle({ enregistrer }: { enregistrer: (nom: string) => Promise<void> }) {
  const [etat, action] = useActionState<Etat, FormData>(
    async (_precedent, form) => {
      const nom = String(form.get('nom')).trim()
      if (!nom) return { message: null, erreur: 'Donne un nom à ton article.' }
      try {
        await enregistrer(nom)
        return { message: `${nom} ajouté ✅`, erreur: null }
      } catch {
        return { message: null, erreur: 'Échec de l’enregistrement, réessaie.' }
      }
    },
    { message: null, erreur: null },
  )

  return (
    <form action={action} className="flex flex-wrap items-center gap-2">
      <label>
        Article <input name="nom" />
      </label>
      <BoutonEnvoyer />
      {etat.message && <p role="status">{etat.message}</p>}
      {etat.erreur && <p role="alert">{etat.erreur}</p>}
    </form>
  )
}

function tests() {
  describe('<AjoutArticle /> (useActionState + useFormStatus)', () => {
    it('refuse un nom vide sans appeler le serveur', async () => {
      const user = userEvent.setup()
      const enregistrer = vi.fn()
      render(<AjoutArticle enregistrer={enregistrer} />)
      await user.click(screen.getByRole('button', { name: 'Ajouter' }))
      expect(await screen.findByRole('alert')).toHaveTextContent('Donne un nom')
      expect(enregistrer).not.toHaveBeenCalled()
    })

    it('désactive le bouton pendant l’envoi, puis confirme', async () => {
      const user = userEvent.setup()
      // Une promesse « pilotée » : le serveur ne répond que quand on appelle resolve()
      const { promise, resolve } = Promise.withResolvers<void>()
      const enregistrer = vi.fn(() => promise)
      render(<AjoutArticle enregistrer={enregistrer} />)

      await user.type(screen.getByLabelText('Article'), 'Pommes')
      await user.click(screen.getByRole('button', { name: 'Ajouter' }))

      // État intermédiaire, visible uniquement parce que la promesse attend
      expect(await screen.findByRole('button', { name: 'Envoi…' })).toBeDisabled()
      expect(enregistrer).toHaveBeenCalledWith('Pommes')

      resolve()
      expect(await screen.findByRole('status')).toHaveTextContent('Pommes ajouté ✅')
      expect(screen.getByRole('button', { name: 'Ajouter' })).toBeEnabled()
    })

    it('affiche une erreur si le serveur échoue', async () => {
      const user = userEvent.setup()
      render(<AjoutArticle enregistrer={vi.fn().mockRejectedValue(new Error('hors ligne'))} />)
      await user.type(screen.getByLabelText('Article'), 'Lait')
      await user.click(screen.getByRole('button', { name: 'Ajouter' }))
      expect(await screen.findByRole('alert')).toHaveTextContent('Échec de l’enregistrement')
    })
  })
}

const serveurLent = () => new Promise<void>((ok) => setTimeout(ok, 1000))

export default function TesterUneAction() {
  return (
    <div>
      <AjoutArticle enregistrer={serveurLent} />
      <LanceurDeTests titre="AjoutArticle.test.tsx" tests={tests} />
    </div>
  )
}

// 🧪 Défis
// 1. Dans le 2e test, appelle resolve() AVANT de vérifier « Envoi… » : que se passe-t-il ?
// 2. Après un ajout réussi, le champ devrait être vidé (c'est le comportement par défaut d'un <form action>). Teste-le avec toHaveValue('').
// 3. Ajoute un test : deux envois rapides ne doivent appeler enregistrer qu'une seule fois.
