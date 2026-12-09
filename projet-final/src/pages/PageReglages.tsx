import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import clsx from 'clsx'
import { db } from '../db.ts'
import { useEtatSynchro } from '../hooks/useEtatSynchro.ts'
import { useInstallation } from '../hooks/useInstallation.ts'
import { useTheme, type ChoixTheme } from '../hooks/useTheme.ts'
import { SYNCHRO_ACTIVE, synchroniser } from '../sync/moteur.ts'

function Carte({ titre, children }: { titre: string; children: React.ReactNode }) {
  return (
    <section className="rounded-carte bg-surface p-4 shadow-sm ring-1 ring-bord">
      <h2 className="mb-3 font-bold">{titre}</h2>
      {children}
    </section>
  )
}

const THEMES: { valeur: ChoixTheme; label: string }[] = [
  { valeur: 'clair', label: '☀️ Clair' },
  { valeur: 'systeme', label: '💻 Système' },
  { valeur: 'sombre', label: '🌙 Sombre' },
]

export function PageReglages() {
  const [theme, setTheme] = useTheme()
  const { installable, installee, ios, installer } = useInstallation()
  const etat = useEtatSynchro()
  const stats = useLiveQuery(async () => ({
    articles: await db.articles.where('supprime').equals(0).count(),
    tombstones: await db.articles.where('supprime').equals(1).count(),
    outbox: await db.outbox.count(),
  }))
  const [stockage, setStockage] = useState<{ persistant: boolean; usage: number } | null>(null)

  useEffect(() => {
    Promise.all([navigator.storage?.persisted(), navigator.storage?.estimate()]).then(([persistant, estimation]) =>
      setStockage({ persistant: !!persistant, usage: estimation?.usage ?? 0 }),
    )
  }, [])

  return (
    <div className="space-y-4">
      <title>Réglages · Courses</title>

      <Carte titre="🎨 Apparence">
        <div role="radiogroup" aria-label="Thème" className="flex gap-1 rounded-full bg-fond p-1">
          {THEMES.map((t) => (
            <button
              key={t.valeur}
              role="radio"
              aria-checked={theme === t.valeur}
              onClick={() => setTheme(t.valeur)}
              className={clsx('h-10 flex-1 rounded-full text-sm font-semibold transition', theme === t.valeur ? 'bg-surface shadow' : 'text-texte-doux')}
            >
              {t.label}
            </button>
          ))}
        </div>
      </Carte>

      <Carte titre="🔄 Synchronisation">
        {!SYNCHRO_ACTIVE && (
          <p className="mb-3 rounded-xl bg-amber-500/15 p-3 text-sm text-amber-800 dark:text-amber-200">
            Version de démonstration hébergée sur GitHub Pages, sans serveur : tes articles restent sur cet appareil. Pour
            tester la synchronisation, lance le projet en local avec <code>npm run projet</code>.
          </p>
        )}
        <dl className="grid grid-cols-2 gap-y-1 text-sm">
          <dt className="text-texte-doux">État</dt>
          <dd>{etat?.type === 'a-jour' ? 'À jour ✓' : etat?.type === 'en-cours' ? 'En cours…' : etat?.type === 'erreur' ? `Erreur : ${etat.message}` : `${etat?.n ?? 0} en attente`}</dd>
          <dt className="text-texte-doux">Dernière synchro</dt>
          <dd>{etat?.type === 'a-jour' && etat.derniere ? new Date(etat.derniere).toLocaleTimeString('fr-FR') : '—'}</dd>
          <dt className="text-texte-doux">Articles</dt>
          <dd>{stats?.articles ?? '…'}</dd>
          <dt className="text-texte-doux">Pierres tombales 🪦</dt>
          <dd>{stats?.tombstones ?? '…'}</dd>
          <dt className="text-texte-doux">Outbox</dt>
          <dd>{stats?.outbox ?? '…'}</dd>
        </dl>
        <button
          onClick={() =>
            toast.promise(synchroniser(), {
              loading: 'Synchronisation…',
              success: (r) => (r === 'deja-en-cours' ? 'Une synchro est déjà en cours' : `⬆️ ${r.envoyes} envoyé(s) · ⬇️ ${r.recus} reçu(s)`),
              error: (e: Error) => `Échec : ${e.message}`,
            })
          }
          className="mt-3 h-11 w-full rounded-full bg-accent font-semibold text-white transition active:scale-95"
        >
          Synchroniser maintenant
        </button>
      </Carte>

      <Carte titre="📲 Installation">
        {installee ? (
          <p className="text-sm">✅ L'application est installée. Merci !</p>
        ) : installable ? (
          <button onClick={installer} className="h-11 w-full rounded-full bg-accent font-semibold text-white">
            Installer l'application
          </button>
        ) : ios ? (
          <p className="text-sm">
            Sur iPhone : touche <strong>Partager ⬆️</strong> puis <strong>Sur l'écran d'accueil ➕</strong>.
          </p>
        ) : (
          <p className="text-sm text-texte-doux">
            Ton navigateur ne propose pas l'installation pour l'instant. Essaie Chrome ou Edge, avec <code>npm run build</code> puis <code>npm run preview</code>.
          </p>
        )}
      </Carte>

      <Carte titre="💾 Stockage">
        <p className="text-sm">
          {stockage ? `${(stockage.usage / 1024).toFixed(0)} Ko utilisés · ${stockage.persistant ? 'persistant ✅' : 'non persistant'}` : '…'}
        </p>
        {stockage && !stockage.persistant && (
          <button
            onClick={async () => {
              const ok = await navigator.storage.persist()
              setStockage((s) => s && { ...s, persistant: ok })
              toast[ok ? 'success' : 'info'](ok ? 'Stockage persistant accordé' : 'Le navigateur a refusé pour l’instant')
            }}
            className="mt-2 h-10 rounded-full bg-accent-doux px-4 text-sm font-semibold text-accent"
          >
            Demander le stockage persistant
          </button>
        )}
      </Carte>
    </div>
  )
}
