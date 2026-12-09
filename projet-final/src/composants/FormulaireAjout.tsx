import { useActionState, useState } from 'react'
import { ajouterArticle, devinerRayon } from '../actions.ts'
import { RAYONS, type Rayon } from '../types.ts'

interface Etat {
  erreur?: string
}

// <form action> + useActionState (module A-05) : pas de state par champ,
// le formulaire est réinitialisé automatiquement après l'envoi.
export function FormulaireAjout() {
  const [nom, setNom] = useState('')
  const [rayonChoisi, setRayonChoisi] = useState<Rayon | null>(null)
  const rayon = rayonChoisi ?? devinerRayon(nom)

  const [etat, action] = useActionState(async (_precedent: Etat, formData: FormData): Promise<Etat> => {
    const texte = String(formData.get('nom') ?? '').trim()
    if (texte.length < 2) return { erreur: 'Écris au moins 2 lettres 🙂' }
    const quantite = Math.max(1, Number(formData.get('quantite')) || 1)
    await ajouterArticle(texte, formData.get('rayon') as Rayon, quantite)
    setNom('')
    setRayonChoisi(null)
    navigator.vibrate?.(10) // petit retour haptique sur Android
    return {}
  }, {})

  return (
    <form action={action} className="rounded-carte bg-surface p-3 shadow-sm ring-1 ring-bord">
      <div className="flex gap-2">
        <label className="sr-only" htmlFor="nom-article">
          Nom de l'article
        </label>
        <input
          id="nom-article"
          name="nom"
          value={nom}
          onChange={(e) => setNom(e.target.value)}
          placeholder="Ajouter un article…"
          autoComplete="off"
          enterKeyHint="done"
          aria-invalid={etat.erreur ? true : undefined}
          aria-describedby={etat.erreur ? 'erreur-ajout' : undefined}
          className="h-12 min-w-0 flex-1 rounded-xl bg-fond px-4 text-base outline-none ring-accent focus:ring-2"
        />
        <label className="sr-only" htmlFor="quantite-article">
          Quantité
        </label>
        <input
          id="quantite-article"
          name="quantite"
          type="number"
          min={1}
          defaultValue={1}
          className="h-12 w-16 rounded-xl bg-fond text-center text-base outline-none ring-accent focus:ring-2"
        />
        <button className="h-12 rounded-xl bg-accent px-4 text-lg font-bold text-white shadow-md shadow-accent/30 transition active:scale-95" aria-label="Ajouter">
          ＋
        </button>
      </div>
      <fieldset className="relative mt-2 flex min-w-0 gap-1 overflow-x-auto pb-1">
        <legend className="sr-only">Rayon</legend>
        {(Object.keys(RAYONS) as Rayon[]).map((r) => (
          <label
            key={r}
            className="shrink-0 cursor-pointer rounded-full px-3 py-1 text-sm text-texte-doux transition has-checked:bg-accent has-checked:text-white has-focus-visible:ring-2 has-focus-visible:ring-accent"
          >
            <input type="radio" name="rayon" value={r} checked={rayon === r} onChange={() => setRayonChoisi(r)} className="sr-only" />
            {RAYONS[r].emoji} {RAYONS[r].nom}
          </label>
        ))}
      </fieldset>
      {etat.erreur && (
        <p id="erreur-ajout" role="alert" className="mt-1 px-1 text-sm text-rose-600 dark:text-rose-400">
          {etat.erreur}
        </p>
      )}
    </form>
  )
}
