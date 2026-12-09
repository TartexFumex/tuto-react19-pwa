import { useEffect, useRef, useState } from 'react'
import clsx from 'clsx'

interface Etape {
  id: string
  nom: string
  commande: string
  duree: number // en secondes « simulées »
  erreur: string
  mainSeulement?: boolean
}

const ETAPES: Etape[] = [
  { id: 'install', nom: 'Installation', commande: 'npm ci', duree: 18, erreur: 'npm ERR! lockfile désynchronisé : lance npm install et commite package-lock.json' },
  { id: 'types', nom: 'Types', commande: 'npm run typecheck', duree: 9, erreur: "src/actions.ts(42,7): error TS2322: Type 'string' is not assignable to type 'number'." },
  { id: 'vitest', nom: 'Tests unitaires', commande: 'npm test', duree: 14, erreur: '❌ panierReducer › ne modifie jamais l’ancien state\n   attendu 1, reçu 2' },
  { id: 'e2e', nom: 'Tests E2E', commande: 'npm run test:e2e', duree: 62, erreur: '[mobile] supprimer puis annuler\n   locator.click: element is outside of the viewport' },
  { id: 'build', nom: 'Build Pages', commande: 'npm run pages', duree: 21, erreur: 'error during build: Could not resolve "./Bouton.module.css"', mainSeulement: true },
  { id: 'deploy', nom: 'Déploiement', commande: 'actions/deploy-pages', duree: 12, erreur: 'Error: Get Pages site failed. Ensure GitHub Pages has been enabled (source : GitHub Actions)', mainSeulement: true },
]

type Statut = 'attente' | 'en-cours' | 'ok' | 'echec' | 'ignore'

export default function PipelineCI() {
  const [evenement, setEvenement] = useState<'pr' | 'main'>('pr')
  const [casses, setCasses] = useState<string[]>([])
  const [statuts, setStatuts] = useState<Record<string, Statut>>({})
  const [enCours, setEnCours] = useState(false)
  const annule = useRef(false)

  useEffect(
    () => () => {
      annule.current = true
    },
    [],
  )

  async function lancer() {
    annule.current = false
    setEnCours(true)
    const resultat: Record<string, Statut> = {}
    let echec = false
    for (const etape of ETAPES) {
      if (annule.current) return
      if (echec || (etape.mainSeulement && evenement === 'pr')) {
        resultat[etape.id] = 'ignore'
        setStatuts({ ...resultat })
        continue
      }
      resultat[etape.id] = 'en-cours'
      setStatuts({ ...resultat })
      await new Promise((r) => setTimeout(r, 250 + etape.duree * 8))
      echec = casses.includes(etape.id)
      resultat[etape.id] = echec ? 'echec' : 'ok'
      setStatuts({ ...resultat })
    }
    setEnCours(false)
  }

  const fini = !enCours && Object.keys(statuts).length === ETAPES.length
  const enEchec = ETAPES.find((e) => statuts[e.id] === 'echec')
  const publie = statuts.deploy === 'ok'

  return (
    <div className="space-y-3">
      <fieldset className="flex flex-wrap gap-3" disabled={enCours}>
        <legend className="mb-1 text-sm font-semibold">Déclencheur</legend>
        <label className="flex items-center gap-1">
          <input type="radio" name="evenement" checked={evenement === 'pr'} onChange={() => setEvenement('pr')} /> Pull request
        </label>
        <label className="flex items-center gap-1">
          <input type="radio" name="evenement" checked={evenement === 'main'} onChange={() => setEvenement('main')} /> Push sur main
        </label>
      </fieldset>

      <ol className="space-y-1">
        {ETAPES.map((etape) => {
          const statut = statuts[etape.id] ?? 'attente'
          return (
            <li
              key={etape.id}
              className={clsx(
                'flex flex-wrap items-center gap-2 rounded-lg border px-3 py-2 transition-colors',
                statut === 'ok' && 'border-emerald-500/40 bg-emerald-500/10',
                statut === 'echec' && 'border-rose-500/50 bg-rose-500/10',
                statut === 'en-cours' && 'border-amber-500/50 bg-amber-500/10',
                (statut === 'attente' || statut === 'ignore') && 'border-slate-500/25',
                statut === 'ignore' && 'opacity-60',
              )}
            >
              <span aria-hidden className={clsx('w-5 text-center', statut === 'en-cours' && 'animate-spin')}>
                {{ attente: '○', 'en-cours': '◌', ok: '✅', echec: '❌', ignore: '⏭️' }[statut]}
              </span>
              <span className="font-semibold">{etape.nom}</span>
              <code className="text-xs">{etape.commande}</code>
              {etape.mainSeulement && <span className="rounded bg-violet-500/15 px-1.5 text-xs">main uniquement</span>}
              <label className="ml-auto flex items-center gap-1 text-sm">
                <input
                  type="checkbox"
                  disabled={enCours}
                  checked={casses.includes(etape.id)}
                  onChange={(e) => setCasses(e.target.checked ? [...casses, etape.id] : casses.filter((c) => c !== etape.id))}
                />
                casser
              </label>
              {statut === 'echec' && <pre className="w-full whitespace-pre-wrap text-xs text-rose-800 dark:text-rose-200">{etape.erreur}</pre>}
            </li>
          )
        })}
      </ol>

      <button onClick={lancer} disabled={enCours}>
        {enCours ? '⏳ Workflow en cours…' : '🚀 Lancer le workflow'}
      </button>

      {fini && (
        <p role="status" className="font-semibold">
          {publie
            ? '🎉 Tout est vert : le site est publié sur GitHub Pages.'
            : enEchec
              ? `🛡️ « ${enEchec.nom} » a échoué : rien n'est publié, les utilisateurs ne voient pas le bug.`
              : '✅ Tout est vert. Sur une PR, on ne publie pas : la PR affiche un ✓ et peut être fusionnée.'}
        </p>
      )}
    </div>
  )
}

// 🧪 Défis
// 1. Casse « Tests unitaires » et lance sur main : quelles étapes sont ignorées ? Retrouve le mot-clé needs dans ci-et-pages.yml.
// 2. Sur une PR, aucune étape « main uniquement » ne tourne : où est la condition dans le vrai workflow ?
// 3. Ordre des étapes : pourquoi lancer les types et les tests unitaires AVANT les tests E2E ? (indice : regarde les durées)
