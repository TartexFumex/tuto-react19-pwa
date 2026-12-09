import { useState } from 'react'

type Strategie = 'CacheFirst' | 'NetworkFirst' | 'StaleWhileRevalidate' | 'NetworkOnly' | 'CacheOnly'

interface Etape {
  icone: string
  texte: string
}

const DESCRIPTIONS: Record<Strategie, string> = {
  CacheFirst: 'Cache d’abord, réseau en secours.',
  NetworkFirst: 'Réseau d’abord, cache en secours.',
  StaleWhileRevalidate: 'Cache tout de suite + mise à jour en arrière-plan.',
  NetworkOnly: 'Toujours le réseau.',
  CacheOnly: 'Toujours le cache.',
}

export default function SimulateurStrategies() {
  const [strategie, setStrategie] = useState<Strategie>('StaleWhileRevalidate')
  const [enLigne, setEnLigne] = useState(true)
  const [versionServeur, setVersionServeur] = useState(1)
  const [cache, setCache] = useState<number | null>(null)
  const [etapes, setEtapes] = useState<Etape[]>([])
  const [affichee, setAffichee] = useState<string>('—')

  // Simulation pure : on calcule les étapes et le nouvel état du cache.
  function requete() {
    const log: Etape[] = []
    let reponse: number | null = null
    let nouveauCache = cache
    const reseau = () => {
      if (!enLigne) {
        log.push({ icone: '📡❌', texte: 'Réseau indisponible' })
        return null
      }
      log.push({ icone: '📡', texte: `Le serveur répond v${versionServeur}` })
      return versionServeur
    }
    const lireCache = () => {
      log.push(cache === null ? { icone: '🗄️❌', texte: 'Cache vide' } : { icone: '🗄️', texte: `Le cache contient v${cache}` })
      return cache
    }

    switch (strategie) {
      case 'CacheFirst':
        reponse = lireCache()
        if (reponse === null) {
          reponse = reseau()
          if (reponse !== null) nouveauCache = reponse
        }
        break
      case 'NetworkFirst':
        reponse = reseau()
        if (reponse !== null) nouveauCache = reponse
        else reponse = lireCache()
        break
      case 'StaleWhileRevalidate': {
        reponse = lireCache()
        const frais = reseau()
        if (frais !== null) {
          nouveauCache = frais
          log.push({ icone: '🔄', texte: `Cache mis à jour en arrière-plan (v${frais}) pour la prochaine fois` })
        }
        if (reponse === null) reponse = frais
        break
      }
      case 'NetworkOnly':
        reponse = reseau()
        break
      case 'CacheOnly':
        reponse = lireCache()
        break
    }
    log.push(reponse === null ? { icone: '💥', texte: 'Échec : rien à afficher' } : { icone: '✅', texte: `Affiché : v${reponse}` })
    setCache(nouveauCache)
    setEtapes(log)
    setAffichee(reponse === null ? '💥 erreur' : `v${reponse}`)
  }

  return (
    <div style={{ display: 'grid', gap: 12 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
        {(Object.keys(DESCRIPTIONS) as Strategie[]).map((s) => (
          <button key={s} onClick={() => setStrategie(s)} style={{ fontWeight: s === strategie ? 'bold' : undefined, outline: s === strategie ? '2px solid #6d4aff' : undefined }}>
            {s}
          </button>
        ))}
      </div>
      <p style={{ margin: 0 }}>
        <strong>{strategie}</strong> : {DESCRIPTIONS[strategie]}
      </p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, textAlign: 'center' }}>
        <Boite titre="📱 Page" valeur={affichee} />
        <Boite titre="🗄️ Cache" valeur={cache === null ? 'vide' : `v${cache}`} />
        <Boite titre={enLigne ? '🌐 Serveur' : '🌐 Serveur (injoignable)'} valeur={`v${versionServeur}`} grise={!enLigne} />
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
        <button onClick={requete}>▶️ Lancer une requête</button>
        <button onClick={() => setEnLigne(!enLigne)}>{enLigne ? '✈️ Passer hors ligne' : '📶 Repasser en ligne'}</button>
        <button onClick={() => setVersionServeur((v) => v + 1)}>🚀 Publier v{versionServeur + 1} sur le serveur</button>
        <button onClick={() => setCache(null)}>🧹 Vider le cache</button>
      </div>
      <ol>
        {etapes.map((e, i) => (
          <li key={i}>
            {e.icone} {e.texte}
          </li>
        ))}
      </ol>
    </div>
  )
}

function Boite({ titre, valeur, grise }: { titre: string; valeur: string; grise?: boolean }) {
  return (
    <div style={{ border: '1px solid #8884', borderRadius: 12, padding: 10, opacity: grise ? 0.4 : 1 }}>
      <div style={{ fontSize: 13 }}>{titre}</div>
      <div style={{ fontSize: 22, fontWeight: 'bold' }}>{valeur}</div>
    </div>
  )
}

// 🧪 Défis (réponds avant de tester !)
// 1. Cache vide, hors ligne, CacheFirst : que s'affiche-t-il ?
// 2. Cache en v1, serveur en v2, StaleWhileRevalidate : quelle version vois-tu à la 1re requête ? à la 2e ?
// 3. Quelle stratégie choisirais-tu pour : une police, une page d'accueil, un paiement, une photo de profil ?
