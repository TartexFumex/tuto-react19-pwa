import { useState, type FormEvent } from 'react'

interface Formulaire {
  pseudo: string
  email: string
  niveau: 'debutant' | 'intermediaire' | 'expert'
  newsletter: boolean
}

const VIDE: Formulaire = { pseudo: '', email: '', niveau: 'debutant', newsletter: false }

export default function FormulaireInscription() {
  const [form, setForm] = useState<Formulaire>(VIDE)
  const [envoye, setEnvoye] = useState<Formulaire | null>(null)

  // Une fonction générique pour mettre à jour un seul champ.
  // keyof Formulaire garantit qu'on ne peut passer qu'un nom de champ existant.
  function maj<K extends keyof Formulaire>(champ: K, valeur: Formulaire[K]) {
    setForm((f) => ({ ...f, [champ]: valeur }))
  }

  const erreurs = {
    pseudo: form.pseudo.length > 0 && form.pseudo.length < 3 ? '3 caractères minimum' : null,
    email: form.email && !form.email.includes('@') ? 'E-mail invalide' : null,
  }
  const valide = form.pseudo.length >= 3 && form.email.includes('@')

  function envoyer(e: FormEvent<HTMLFormElement>) {
    e.preventDefault() // sinon le navigateur recharge la page
    setEnvoye(form)
    setForm(VIDE)
  }

  return (
    <form onSubmit={envoyer} style={{ display: 'grid', gap: 10, maxWidth: 360 }}>
      <label>
        Pseudo
        <input value={form.pseudo} onChange={(e) => maj('pseudo', e.target.value)} style={{ display: 'block', width: '100%' }} />
        {erreurs.pseudo && <small style={{ color: 'crimson' }}>{erreurs.pseudo}</small>}
      </label>
      <label>
        E-mail
        <input type="email" value={form.email} onChange={(e) => maj('email', e.target.value)} style={{ display: 'block', width: '100%' }} />
        {erreurs.email && <small style={{ color: 'crimson' }}>{erreurs.email}</small>}
      </label>
      <label>
        Niveau
        <select
          value={form.niveau}
          onChange={(e) => maj('niveau', e.target.value as Formulaire['niveau'])}
          style={{ display: 'block' }}
        >
          <option value="debutant">Débutant</option>
          <option value="intermediaire">Intermédiaire</option>
          <option value="expert">Expert</option>
        </select>
      </label>
      <label>
        <input type="checkbox" checked={form.newsletter} onChange={(e) => maj('newsletter', e.target.checked)} />{' '}
        Recevoir la newsletter
      </label>
      <button type="submit" disabled={!valide}>
        S'inscrire
      </button>
      {envoye && <pre style={{ fontSize: 12 }}>Reçu : {JSON.stringify(envoye, null, 2)}</pre>}
    </form>
  )
}

// 🧪 Défis
// 1. Retire e.preventDefault() et soumets le formulaire : que se passe-t-il ?
// 2. Ajoute un champ "age" (nombre) au type Formulaire et au formulaire.
// 3. Essaie maj('pseudo', 42) : que dit TypeScript ?
