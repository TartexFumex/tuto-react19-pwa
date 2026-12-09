import { useEffect, useState } from 'react'

const FRUITS = ['Abricot', 'Ananas', 'Banane', 'Cerise', 'Citron', 'Fraise', 'Framboise', 'Kiwi', 'Mangue', 'Melon', 'Myrtille', 'Orange', 'Pêche', 'Poire', 'Pomme', 'Prune']

// Une fausse API : répond après un délai aléatoire et respecte AbortSignal.
function rechercher(texte: string, signal: AbortSignal): Promise<string[]> {
  return new Promise((resolve, reject) => {
    const delai = 200 + Math.random() * 800
    const t = setTimeout(
      () => resolve(FRUITS.filter((f) => f.toLowerCase().includes(texte.toLowerCase()))),
      delai,
    )
    signal.addEventListener('abort', () => {
      clearTimeout(t)
      reject(new DOMException('Annulé', 'AbortError'))
    })
  })
}

export default function RechercheAvecEffet() {
  const [texte, setTexte] = useState('')
  const [resultats, setResultats] = useState<string[]>([])
  const [chargement, setChargement] = useState(false)

  useEffect(() => {
    if (!texte) {
      setResultats([])
      return
    }
    const controleur = new AbortController()
    setChargement(true)
    rechercher(texte, controleur.signal)
      .then((r) => {
        setResultats(r)
        setChargement(false)
      })
      .catch(() => {}) // requête annulée : on ignore
    // Si `texte` change avant la réponse, on annule l'ancienne requête.
    // Sans cela, une réponse lente pourrait écraser une réponse plus récente !
    return () => controleur.abort()
  }, [texte])

  return (
    <div>
      <input value={texte} onChange={(e) => setTexte(e.target.value)} placeholder="Tape « an » ou « po »…" />
      {chargement && <span> ⏳</span>}
      <ul>
        {resultats.map((r) => (
          <li key={r}>{r}</li>
        ))}
      </ul>
    </div>
  )
}

// 🧪 Défis
// 1. Supprime `return () => controleur.abort()` puis tape vite « p », « po », « poi ».
//    Les résultats affichés correspondent-ils toujours au texte ? (C'est une "race condition".)
// 2. N'affiche « Aucun résultat » que lorsque la recherche est terminée et vide.
