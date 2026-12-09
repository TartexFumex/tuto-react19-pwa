import { useEffect, useRef, useState } from 'react'
import clsx from 'clsx'
import { userEvent, waitFor, within } from '../../mini-vitest.tsx'

// --- La mini-appli « testée » ------------------------------------------------

interface Article {
  nom: string
  synchro: boolean
}

function MiniCourses({ enLigne, bug }: { enLigne: boolean; bug: boolean }) {
  const [articles, setArticles] = useState<Article[]>([])
  const [nom, setNom] = useState('')
  const [dejaHorsLigne, setDejaHorsLigne] = useState(false)
  const enAttente = articles.filter((a) => !a.synchro).length

  useEffect(() => {
    if (!enLigne) setDejaHorsLigne(true)
  }, [enLigne])

  // Quand le réseau est là, l'outbox part après un petit délai (comme un vrai serveur)
  useEffect(() => {
    if (!enLigne || enAttente === 0 || (bug && dejaHorsLigne)) return
    const id = setTimeout(() => setArticles((liste) => liste.map((a) => ({ ...a, synchro: true }))), 700)
    return () => clearTimeout(id)
  }, [enLigne, enAttente, bug, dejaHorsLigne])

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <strong>Courses.</strong>
        <span role="status" className="rounded-full bg-slate-500/15 px-2 text-sm">
          {!enLigne && enAttente > 0 ? `${enAttente} en attente` : enAttente > 0 ? 'Synchro…' : 'À jour'}
        </span>
      </div>
      {!enLigne && <p className="text-sm">📴 Hors ligne · tes modifications sont gardées</p>}
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          if (nom.trim()) setArticles([...articles, { nom: nom.trim(), synchro: false }])
          setNom('')
        }}
      >
        <input
          aria-label="Nom de l'article"
          value={nom}
          onChange={(e) => setNom(e.target.value)}
          className="min-w-0 flex-1 rounded-lg border border-slate-500/40 bg-transparent px-2 py-1"
        />
        <button>Ajouter</button>
      </form>
      <ul className="space-y-1">
        {articles.map((a) => (
          <li key={a.nom}>
            <label>
              <input type="checkbox" /> {a.nom}
            </label>{' '}
            {!a.synchro && <span aria-hidden>⏳</span>}
          </li>
        ))}
      </ul>
    </div>
  )
}

// --- Le « faux Playwright » --------------------------------------------------

interface Contexte {
  racine: HTMLElement
  user: ReturnType<typeof userEvent.setup>
  setEnLigne: (v: boolean) => void
  setMonte: (v: boolean) => void
}

const attendreTexte = async (racine: HTMLElement, texte: string) => {
  try {
    // comme expect(…).toHaveText() de Playwright : on réessaie jusqu'au délai
    await waitFor(() => {
      const statut = within(racine).getByRole('status').textContent
      if (statut !== texte) throw new Error(statut ?? '')
    }, { timeout: 2000 })
  } catch {
    const recu = within(racine).queryByRole('status')?.textContent
    throw new Error(`Délai de 2 000 ms dépassé : attendu « ${texte} », reçu « ${recu} »`)
  }
}

const ETAPES: { code: string; jouer: (c: Contexte) => Promise<void> }[] = [
  { code: "await page.goto('/')", jouer: async (c) => c.setMonte(true) },
  {
    code: "await page.getByRole('textbox', { name: \"Nom de l'article\" }).fill('Pommes')",
    jouer: async (c) => {
      const champ = within(c.racine).getByRole('textbox', { name: "Nom de l'article" })
      await c.user.clear(champ)
      await c.user.type(champ, 'Pommes')
    },
  },
  {
    code: "await page.getByRole('button', { name: 'Ajouter' }).click()",
    jouer: async (c) => c.user.click(within(c.racine).getByRole('button', { name: 'Ajouter' })),
  },
  { code: "await expect(page.getByRole('status')).toHaveText('À jour')", jouer: (c) => attendreTexte(c.racine, 'À jour') },
  { code: 'await context.setOffline(true)', jouer: async (c) => c.setEnLigne(false) },
  {
    code: "await page.getByRole('textbox', { name: \"Nom de l'article\" }).fill('Fraises')",
    jouer: async (c) => {
      const champ = within(c.racine).getByRole('textbox', { name: "Nom de l'article" })
      await c.user.clear(champ)
      await c.user.type(champ, 'Fraises')
    },
  },
  {
    code: "await page.getByRole('button', { name: 'Ajouter' }).click()",
    jouer: async (c) => c.user.click(within(c.racine).getByRole('button', { name: 'Ajouter' })),
  },
  { code: "await expect(page.getByRole('status')).toHaveText('1 en attente')", jouer: (c) => attendreTexte(c.racine, '1 en attente') },
  { code: 'await context.setOffline(false)', jouer: async (c) => c.setEnLigne(true) },
  { code: "await expect(page.getByRole('status')).toHaveText('À jour')", jouer: (c) => attendreTexte(c.racine, 'À jour') },
]

type Statut = 'attente' | 'en-cours' | 'ok' | 'echec'

export default function ScenarioPlaywright() {
  const [monte, setMonte] = useState(false)
  const [enLigne, setEnLigne] = useState(true)
  const [bug, setBug] = useState(false)
  const [statuts, setStatuts] = useState<Statut[]>(ETAPES.map(() => 'attente'))
  const [erreur, setErreur] = useState<string | null>(null)
  const [occupe, setOccupe] = useState(false)
  const [essai, setEssai] = useState(0) // pour remonter une appli neuve
  const navigateur = useRef<HTMLDivElement>(null)
  const user = useRef(userEvent.setup({ delay: 40 }))

  const prochaine = statuts.findIndex((s) => s === 'attente')
  const reussi = statuts.every((s) => s === 'ok')
  const termine = prochaine === -1 || statuts.includes('echec')

  async function jouer(index: number) {
    setStatuts((s) => s.map((v, i) => (i === index ? 'en-cours' : v)))
    // laisse React afficher l'état précédent avant de jouer l'étape
    await new Promise((r) => setTimeout(r, 50))
    try {
      await ETAPES[index].jouer({ racine: navigateur.current!, user: user.current, setEnLigne, setMonte })
      await new Promise((r) => setTimeout(r, 50))
      setStatuts((s) => s.map((v, i) => (i === index ? 'ok' : v)))
      return true
    } catch (e) {
      setStatuts((s) => s.map((v, i) => (i === index ? 'echec' : v)))
      setErreur(e instanceof Error ? e.message : String(e))
      return false
    }
  }

  async function pasSuivant() {
    setOccupe(true)
    await jouer(prochaine)
    setOccupe(false)
  }

  async function toutJouer() {
    setOccupe(true)
    for (let i = prochaine; i < ETAPES.length; i++) if (!(await jouer(i))) break
    setOccupe(false)
  }

  function recommencer() {
    setMonte(false)
    setEnLigne(true)
    setErreur(null)
    setStatuts(ETAPES.map(() => 'attente'))
    setEssai((e) => e + 1)
  }

  return (
    <div className="grid gap-4">
      <div className="min-w-0">
        <p className="mb-1 text-sm font-semibold">📄 e2e/courses.spec.ts</p>
        <ol className="overflow-x-auto rounded-xl bg-slate-900 p-3 font-mono text-xs text-slate-100">
          {ETAPES.map((etape, i) => (
            <li
              key={i}
              className={clsx(
                'whitespace-pre rounded px-1 py-0.5',
                statuts[i] === 'en-cours' && 'bg-amber-500/30',
                statuts[i] === 'echec' && 'bg-rose-500/40',
              )}
            >
              <span aria-hidden className="inline-block w-5">
                {{ attente: ' ', 'en-cours': '▸', ok: '✓', echec: '✗' }[statuts[i]]}
              </span>
              {etape.code}
            </li>
          ))}
        </ol>
        {erreur && (
          <p role="alert" className="mt-2 rounded-lg bg-rose-500/15 p-2 text-sm text-rose-800 dark:text-rose-200">
            ❌ {erreur}
          </p>
        )}
        {reussi && <p className="mt-2 font-semibold text-emerald-800 dark:text-emerald-300">✅ 1 passed</p>}
        <div className="mt-2 flex flex-wrap gap-2">
          <button onClick={pasSuivant} disabled={occupe || termine}>
            ▶ Pas suivant
          </button>
          <button onClick={toutJouer} disabled={occupe || termine}>
            ⏩ Tout jouer
          </button>
          <button onClick={recommencer} disabled={occupe}>
            ↺ Recommencer
          </button>
        </div>
        <label className="mt-2 flex items-center gap-2 text-sm">
          <input type="checkbox" checked={bug} onChange={(e) => setBug(e.target.checked)} />
          🐛 Bug : la synchro ne repart pas au retour du réseau
        </label>
      </div>

      <div className="min-w-0">
        <p className="mb-1 text-sm font-semibold">
          🌐 Navigateur piloté {monte && (enLigne ? '· 🟢 en ligne' : '· 📴 hors ligne')}
        </p>
        <div ref={navigateur} className="min-h-40 max-w-md rounded-xl border border-slate-500/30 p-3">
          {monte ? <MiniCourses key={essai} enLigne={enLigne} bug={bug} /> : <p className="text-sm opacity-70">about:blank</p>}
        </div>
      </div>
    </div>
  )
}

// 🧪 Défis
// 1. Active le bug, puis « Tout jouer » : quelle étape échoue, et pourquoi le message parle-t-il d'un délai ?
// 2. Dans le vrai projet, ouvre projet-final/e2e/courses.spec.ts et retrouve ce scénario. Que fait la ligne expect.poll ?
// 3. Lance npx playwright test --ui dans projet-final et rejoue le test « hors ligne » pas à pas.
