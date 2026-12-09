import { useOptimistic, useState, startTransition } from 'react'

interface Message {
  id: string
  texte: string
  enCours?: boolean
}

// Une fausse API lente qui échoue si le message contient "erreur".
async function envoyerAuServeur(texte: string): Promise<Message> {
  await new Promise((r) => setTimeout(r, 1500))
  if (texte.toLowerCase().includes('erreur')) throw new Error('Le serveur a refusé le message')
  return { id: crypto.randomUUID(), texte }
}

export default function MessagerieOptimiste() {
  const [messages, setMessages] = useState<Message[]>([{ id: '1', texte: 'Salut ! 👋' }])
  const [erreur, setErreur] = useState<string | null>(null)
  const [optimistes, ajouterOptimiste] = useOptimistic(messages, (actuels, nouveau: Message) => [
    ...actuels,
    { ...nouveau, enCours: true },
  ])

  async function envoyer(formData: FormData) {
    const texte = String(formData.get('texte') ?? '').trim()
    if (!texte) return
    setErreur(null)
    ajouterOptimiste({ id: crypto.randomUUID(), texte }) // affiché tout de suite
    try {
      const sauve = await envoyerAuServeur(texte)
      startTransition(() => setMessages((m) => [...m, sauve]))
    } catch (e) {
      // Rien à annuler : à la fin de l'action, la liste optimiste revient à `messages`.
      startTransition(() => setErreur((e as Error).message))
    }
  }

  return (
    <div style={{ maxWidth: 360 }}>
      <ul style={{ listStyle: 'none', padding: 0 }}>
        {optimistes.map((m) => (
          <li
            key={m.id}
            style={{
              margin: '6px 0',
              padding: '6px 10px',
              borderRadius: 12,
              background: '#6d4aff',
              color: 'white',
              opacity: m.enCours ? 0.5 : 1,
              transition: 'opacity .3s',
            }}
          >
            {m.texte} {m.enCours && <small>(envoi…)</small>}
          </li>
        ))}
      </ul>
      {erreur && <p style={{ color: 'crimson' }}>⚠️ {erreur}</p>}
      <form action={envoyer} style={{ display: 'flex', gap: 8 }}>
        <input name="texte" placeholder="Écris « erreur » pour tester un échec" style={{ flex: 1 }} />
        <button>Envoyer</button>
      </form>
    </div>
  )
}

// 🧪 Défis
// 1. Envoie un message contenant "erreur" : observe le message fantôme disparaître.
// 2. Ajoute un bouton ❤️ à chaque message avec un compteur de likes optimiste.
