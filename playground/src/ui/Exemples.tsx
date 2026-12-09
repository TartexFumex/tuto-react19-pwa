import { Component, Suspense, lazy, use, useEffect, useMemo, useState, type ReactNode } from 'react'
import hljs from 'highlight.js/lib/core'
import typescript from 'highlight.js/lib/languages/typescript'
import type { Exemple, Module } from '../contenu.ts'
import { useProgression } from '../progression.ts'
import { lien } from '../routeur.ts'

hljs.registerLanguage('typescript', typescript)

export function Exemples({ module, selection }: { module: Module; selection?: string }) {
  const vus = useProgression((s) => s.exemplesVus)
  const courant = module.exemples.find((e) => e.nom === selection) ?? module.exemples[0]

  if (!courant) return <p>Ce module n'a pas d'exemple exécutable : tout se passe dans la leçon.</p>

  return (
    <div className="pg-exemples">
      <ul className="pg-puces" aria-label="Exemples du module">
        {module.exemples.map((e) => (
          <li key={e.id}>
            <a href={lien.module(module.id, 'exemples', e.nom)} aria-current={e === courant ? 'true' : undefined}>
              {vus[e.id] ? '✔︎ ' : ''}
              {e.nom}
            </a>
          </li>
        ))}
      </ul>
      <Scene key={courant.id} exemple={courant} />
    </div>
  )
}

function Scene({ exemple }: { exemple: Exemple }) {
  const marquerExemple = useProgression((s) => s.marquerExemple)
  const [vue, setVue] = useState<'resultat' | 'code'>('resultat')
  const Composant = useMemo(() => lazy(exemple.charger), [exemple])
  // Une promesse créée une seule fois par exemple, lue avec use() (module A-05).
  const source = useMemo(() => exemple.source(), [exemple])
  const [cle, setCle] = useState(0)

  useEffect(() => marquerExemple(exemple.id), [exemple.id, marquerExemple])

  return (
    <section className="pg-scene">
      <header>
        <code>
          cours/{exemple.id.split('/').slice(0, 2).join('/')}/exemples/{exemple.nom}.tsx
        </code>
        <div className="pg-bascule">
          <button aria-pressed={vue === 'resultat'} onClick={() => setVue('resultat')}>
            ▶️ Résultat
          </button>
          <button aria-pressed={vue === 'code'} onClick={() => setVue('code')}>
            {'</>'} Code
          </button>
          <button onClick={() => setCle((c) => c + 1)} title="Remonter le composant (remet son state à zéro)">
            🔄
          </button>
        </div>
      </header>
      <div className="pg-scene-contenu" hidden={vue !== 'resultat'}>
        <ErrorBoundary>
          <Suspense fallback={<p>Chargement…</p>}>
            <Composant key={cle} />
          </Suspense>
        </ErrorBoundary>
      </div>
      {vue === 'code' && (
        <Suspense fallback={<p>Chargement du code…</p>}>
          <Code source={source} />
        </Suspense>
      )}
      <p className="pg-astuce">
        💡 Ouvre ce fichier dans ton éditeur et modifie-le : le résultat se met à jour instantanément. Les
        « 🧪 Défis » sont en bas du fichier.
      </p>
    </section>
  )
}

function Code({ source }: { source: Promise<string> }) {
  const texte = use(source)
  const html = hljs.highlight(texte, { language: 'typescript' }).value
  return (
    <pre className="pg-code">
      <code className="hljs" dangerouslySetInnerHTML={{ __html: html }} />
    </pre>
  )
}

// Les Error Boundaries doivent encore être écrites sous forme de classe.
class ErrorBoundary extends Component<{ children: ReactNode }, { erreur: Error | null }> {
  state = { erreur: null as Error | null }
  static getDerivedStateFromError(erreur: Error) {
    return { erreur }
  }
  render() {
    if (this.state.erreur) {
      return (
        <div className="pg-erreur">
          <strong>💥 Erreur :</strong> {this.state.erreur.message}
          <button onClick={() => this.setState({ erreur: null })}>Réessayer</button>
        </div>
      )
    }
    return this.props.children
  }
}
