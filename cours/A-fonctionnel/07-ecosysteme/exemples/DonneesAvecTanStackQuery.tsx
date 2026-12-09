import { QueryClient, QueryClientProvider, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'

interface Tache {
  id: number
  titre: string
}

// --- Une fausse API en mémoire ---
let base: Tache[] = [
  { id: 1, titre: 'Lire la doc de TanStack Query' },
  { id: 2, titre: 'Comprendre les queryKey' },
]
const api = {
  async lister(): Promise<Tache[]> {
    await new Promise((r) => setTimeout(r, 700))
    return [...base]
  },
  async ajouter(titre: string): Promise<Tache> {
    await new Promise((r) => setTimeout(r, 700))
    if (titre.includes('bug')) throw new Error('Le serveur a planté 🐛')
    const t = { id: Date.now(), titre }
    base = [...base, t]
    return t
  },
}

function ListeTaches() {
  const queryClient = useQueryClient()
  const [titre, setTitre] = useState('')

  const { data, isPending, isFetching, error } = useQuery({
    queryKey: ['taches'],
    queryFn: api.lister,
  })

  const ajout = useMutation({
    mutationFn: api.ajouter,
    // Après succès, on invalide le cache : la liste est rechargée automatiquement.
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['taches'] }),
  })

  if (isPending) return <p>⏳ Chargement initial…</p>
  if (error) return <p>Erreur : {error.message}</p>

  return (
    <div>
      <ul>
        {data.map((t) => (
          <li key={t.id}>{t.titre}</li>
        ))}
        {ajout.isPending && <li style={{ opacity: 0.5 }}>{ajout.variables}</li>}
      </ul>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          ajout.mutate(titre, { onSuccess: () => setTitre('') })
        }}
      >
        <input value={titre} onChange={(e) => setTitre(e.target.value)} placeholder="Écris « bug » pour une erreur" />{' '}
        <button disabled={!titre || ajout.isPending}>Ajouter</button>
      </form>
      {ajout.error && <p style={{ color: 'crimson' }}>{ajout.error.message}</p>}
      <p style={{ fontSize: 13 }}>
        {isFetching ? '🔄 Rafraîchissement en arrière-plan…' : '✅ Données à jour (en cache)'}
      </p>
    </div>
  )
}

export default function DonneesAvecTanStackQuery() {
  const [client] = useState(() => new QueryClient())
  return (
    <QueryClientProvider client={client}>
      <ListeTaches />
    </QueryClientProvider>
  )
}

// 🧪 Défis
// 1. Ajoute un bouton "Rafraîchir" qui appelle queryClient.invalidateQueries.
// 2. Mets `staleTime: 10_000` dans useQuery : quand la liste est-elle rechargée maintenant ?
// 3. Ajoute un bouton de suppression avec une seconde mutation.
