import { useActionState } from 'react'
import { useFormStatus } from 'react-dom'

// Une fausse API qui met 1,5 s à répondre et refuse certains pseudos.
async function inscrire(pseudo: string): Promise<string | null> {
  await new Promise((r) => setTimeout(r, 1500))
  if (['admin', 'root'].includes(pseudo.toLowerCase())) return `Le pseudo « ${pseudo} » est déjà pris.`
  return null
}

interface Etat {
  erreur?: string
  inscrits: string[]
}

// Un bouton réutilisable qui lit l'état de SON formulaire parent.
function BoutonEnvoyer({ children }: { children: React.ReactNode }) {
  const { pending, data } = useFormStatus()
  return (
    <button type="submit" disabled={pending}>
      {pending ? `⏳ Inscription de ${data?.get('pseudo')}…` : children}
    </button>
  )
}

export default function InscriptionAvecActions() {
  const [etat, action, enCours] = useActionState(
    async (precedent: Etat, formData: FormData): Promise<Etat> => {
      const pseudo = String(formData.get('pseudo') ?? '').trim()
      if (pseudo.length < 3) return { ...precedent, erreur: '3 caractères minimum.' }
      const erreur = await inscrire(pseudo)
      if (erreur) return { ...precedent, erreur }
      return { erreur: undefined, inscrits: [...precedent.inscrits, pseudo] }
    },
    { inscrits: [] },
  )

  return (
    <div>
      {/* Pas de state par champ, pas de preventDefault : React gère tout. */}
      <form action={action} style={{ display: 'flex', gap: 8 }}>
        <input name="pseudo" placeholder="Pseudo (essaie « admin »)" />
        <BoutonEnvoyer>S'inscrire</BoutonEnvoyer>
      </form>
      {etat.erreur && <p style={{ color: 'crimson' }}>❌ {etat.erreur}</p>}
      <p>{enCours ? 'Envoi en cours…' : `${etat.inscrits.length} inscrit(s)`}</p>
      <ul>
        {etat.inscrits.map((p) => (
          <li key={p}>✅ {p}</li>
        ))}
      </ul>
    </div>
  )
}

// 🧪 Défis
// 1. Ajoute un champ "email" et valide-le dans l'action.
// 2. Remarque que le champ se vide après un envoi réussi : c'est React qui réinitialise le <form>.
// 3. Clique très vite plusieurs fois avec des pseudos différents : les envois sont traités dans l'ordre.
