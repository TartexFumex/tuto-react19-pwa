import { useState } from 'react'

// Une simulation 100 % en mémoire de deux appareils et d'un serveur,
// avec outbox, curseur de synchro et résolution last-write-wins.

interface Article {
  id: string
  nom: string
  pris: boolean
  supprime: boolean
  modifieLe: number
}

interface Appareil {
  nom: string
  enLigne: boolean
  articles: Record<string, Article>
  outbox: Article[]
  curseur: number
}

interface Serveur {
  articles: Record<string, Article & { version: number }>
  version: number
}

let horloge = 1000
const maintenant = () => ++horloge // une horloge logique, pour une démo lisible

const DEPART: Article = { id: 'a1', nom: 'Pommes', pris: false, supprime: false, modifieLe: 1000 }

function nouvelAppareil(nom: string): Appareil {
  return { nom, enLigne: true, articles: { a1: DEPART }, outbox: [], curseur: 1 }
}

export default function SimulateurSynchro() {
  const [appareils, setAppareils] = useState<Appareil[]>([nouvelAppareil('📱 Téléphone A'), nouvelAppareil('📱 Téléphone B')])
  const [serveur, setServeur] = useState<Serveur>({ articles: { a1: { ...DEPART, version: 1 } }, version: 1 })
  const [journal, setJournal] = useState<string[]>([])

  const log = (m: string) => setJournal((j) => [m, ...j].slice(0, 8))

  // Écriture locale + ajout à l'outbox
  function modifier(i: number, article: Article) {
    const a = { ...article, modifieLe: maintenant() }
    setAppareils((liste) =>
      liste.map((ap, k) => (k === i ? { ...ap, articles: { ...ap.articles, [a.id]: a }, outbox: [...ap.outbox, a] } : ap)),
    )
  }

  function synchroniser(i: number) {
    const ap = appareils[i]
    if (!ap.enLigne) return log(`${ap.nom} : ✈️ hors ligne, la synchro attendra`)

    // PUSH : le serveur applique chaque changement en last-write-wins
    const s = { articles: { ...serveur.articles }, version: serveur.version }
    for (const c of ap.outbox) {
      const existant = s.articles[c.id]
      if (!existant || c.modifieLe > existant.modifieLe) {
        s.articles[c.id] = { ...c, version: ++s.version }
      } else {
        log(`${ap.nom} : ⚔️ conflit sur « ${c.nom} », la version du serveur est plus récente`)
      }
    }
    // PULL : tout ce qui a changé depuis le curseur de l'appareil
    const changements = Object.values(s.articles).filter((x) => x.version > ap.curseur)
    const articles = { ...ap.articles }
    for (const { version: _v, ...c } of changements) articles[c.id] = c

    setServeur(s)
    setAppareils((liste) => liste.map((x, k) => (k === i ? { ...x, articles, outbox: [], curseur: s.version } : x)))
    log(`${ap.nom} : ⬆️ ${ap.outbox.length} envoyé(s), ⬇️ ${changements.length} reçu(s)`)
  }

  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10 }}>
        {appareils.map((ap, i) => (
          <section key={ap.nom} style={{ border: '2px solid #8884', borderRadius: 16, padding: 10, opacity: ap.enLigne ? 1 : 0.85 }}>
            <h3 style={{ margin: 0 }}>{ap.nom}</h3>
            <label style={{ fontSize: 13 }}>
              <input
                type="checkbox"
                checked={ap.enLigne}
                onChange={(e) => setAppareils((l) => l.map((x, k) => (k === i ? { ...x, enLigne: e.target.checked } : x)))}
              />{' '}
              {ap.enLigne ? '📶 En ligne' : '✈️ Hors ligne'}
            </label>
            <ul style={{ listStyle: 'none', padding: 0 }}>
              {Object.values(ap.articles)
                .filter((a) => !a.supprime)
                .map((a) => (
                  <li key={a.id} style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
                    <input type="checkbox" checked={a.pris} onChange={() => modifier(i, { ...a, pris: !a.pris })} />
                    <input
                      value={a.nom}
                      onChange={(e) => modifier(i, { ...a, nom: e.target.value })}
                      style={{ width: 100, textDecoration: a.pris ? 'line-through' : undefined }}
                    />
                    <button onClick={() => modifier(i, { ...a, supprime: true })} title="Supprimer (tombstone)">
                      🗑️
                    </button>
                  </li>
                ))}
            </ul>
            <button onClick={() => modifier(i, { id: crypto.randomUUID().slice(0, 4), nom: 'Nouvel article', pris: false, supprime: false, modifieLe: 0 })}>
              ➕
            </button>{' '}
            <button onClick={() => synchroniser(i)}>🔄 Synchroniser</button>
            <p style={{ fontSize: 12, margin: '6px 0 0' }}>
              Outbox : {ap.outbox.length} en attente · curseur v{ap.curseur}
            </p>
          </section>
        ))}
      </div>
      <section style={{ marginTop: 10, padding: 10, borderRadius: 16, background: '#6d4aff22' }}>
        <strong>☁️ Serveur (v{serveur.version})</strong> :{' '}
        {Object.values(serveur.articles)
          .map((a) => `${a.supprime ? '🪦' : a.pris ? '✅' : '⬜'} ${a.nom} (v${a.version})`)
          .join(' · ')}
      </section>
      <ol style={{ fontSize: 13 }}>
        {journal.map((j, k) => (
          <li key={k}>{j}</li>
        ))}
      </ol>
    </div>
  )
}

// 🧪 Scénarios à jouer
// 1. Passe A hors ligne, renomme "Pommes" en "Poires", ajoute un article. Synchronise A : rien ne part.
//    Repasse A en ligne, synchronise A, puis B : B reçoit tout.
// 2. Conflit : passe A et B hors ligne. Renomme l'article sur A, PUIS sur B. Repasse-les en ligne,
//    synchronise A puis B. Qui gagne ? (last-write-wins : la modification la plus récente.)
// 3. Supprime un article sur B et synchronise : remarque la pierre tombale 🪦 sur le serveur.
