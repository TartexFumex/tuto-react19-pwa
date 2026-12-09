import { useEffect, useState } from 'react'

// La Cache API est celle qu'utilisent les service workers (et Workbox).
// Elle est aussi accessible depuis la page : on peut donc l'explorer ici.
const NOM_CACHE = 'demo-tuto'

export default function ExplorateurCacheApi() {
  const [entrees, setEntrees] = useState<string[]>([])
  const [cles, setCles] = useState<string[]>([])
  const [lu, setLu] = useState<string>('')

  async function rafraichir() {
    setCles(await caches.keys())
    const cache = await caches.open(NOM_CACHE)
    const requetes = await cache.keys()
    setEntrees(requetes.map((r) => new URL(r.url).pathname))
  }

  useEffect(() => {
    rafraichir()
  }, [])

  async function stocker() {
    const cache = await caches.open(NOM_CACHE)
    const chemin = `/demo/note-${Date.now() % 10000}.json`
    // On fabrique une réponse HTTP de toutes pièces et on la range dans le cache.
    await cache.put(chemin, Response.json({ texte: 'Hors ligne, je suis toujours là !', date: new Date().toISOString() }))
    rafraichir()
  }

  async function lire(chemin: string) {
    const cache = await caches.open(NOM_CACHE)
    const reponse = await cache.match(chemin)
    setLu(reponse ? JSON.stringify(await reponse.json(), null, 2) : 'Introuvable')
  }

  async function supprimer() {
    await caches.delete(NOM_CACHE)
    setLu('')
    rafraichir()
  }

  return (
    <div>
      <p style={{ fontSize: 13 }}>Caches existants sur cette origine : {cles.length ? cles.join(', ') : 'aucun'}</p>
      <div style={{ display: 'flex', gap: 6 }}>
        <button onClick={stocker}>➕ Mettre une réponse en cache</button>
        <button onClick={supprimer}>🗑️ Supprimer le cache « {NOM_CACHE} »</button>
      </div>
      <ul>
        {entrees.map((e) => (
          <li key={e}>
            <button onClick={() => lire(e)}>📄 {e}</button>
          </li>
        ))}
      </ul>
      {lu && <pre style={{ background: '#0001', padding: 8, borderRadius: 8 }}>{lu}</pre>}
      <p style={{ fontSize: 13 }}>
        👀 Ouvre les outils du navigateur, onglet <strong>Application → Cache Storage</strong> pour voir le cache.
      </p>
    </div>
  )
}

// 🧪 Défis
// 1. Ajoute un bouton qui met en cache le résultat d'un vrai fetch('/') avec cache.add('/').
// 2. Passe hors ligne dans les outils du navigateur : peux-tu toujours lire tes entrées ?
