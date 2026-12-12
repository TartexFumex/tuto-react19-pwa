import { Component, Suspense, lazy, use, useEffect, useMemo, useState, type ReactNode } from 'react'
import hljs from 'highlight.js/lib/core'
import typescript from 'highlight.js/lib/languages/typescript'
import { versionDe, type Exemple, type Module } from '../contenu.ts'
import { useLangue, useTextes } from '../i18n.ts'
import { useProgression } from '../progression.ts'
import { lien } from '../routeur.ts'

hljs.registerLanguage('typescript', typescript)

export function Exemples({ module, selection }: { module: Module; selection?: string }) {
  const t = useTextes()
  const langue = useLangue((s) => s.langue)
  const vus = useProgression((s) => s.exemplesVus)
  const courant = module.exemples.find((e) => e.nom === selection) ?? module.exemples[0]

  if (!courant) return <p>{t.exemples.aucun}</p>

  return (
    <div className="pg-exemples">
      <ul className="pg-puces" aria-label={t.exemples.aria}>
        {module.exemples.map((e) => (
          <li key={e.id}>
            <a href={lien.module(module.id, 'exemples', e.nom)} aria-current={e === courant ? 'true' : undefined}>
              {vus[e.id] ? '★ ' : ''}
              {e.nom}
            </a>
          </li>
        ))}
      </ul>
      <Scene key={`${courant.id}-${langue}`} exemple={courant} />
    </div>
  )
}

function Scene({ exemple }: { exemple: Exemple }) {
  const t = useTextes()
  const version = versionDe(exemple, useLangue((s) => s.langue))
  const marquerExemple = useProgression((s) => s.marquerExemple)
  const [vue, setVue] = useState<'resultat' | 'code'>('resultat')
  const Composant = useMemo(() => lazy(version.charger), [version])
  // Une promesse créée une seule fois par exemple, lue avec use() (module A-05).
  const source = useMemo(() => version.source(), [version])
  const [cle, setCle] = useState(0)

  useEffect(() => marquerExemple(exemple.id), [exemple.id, marquerExemple])

  return (
    <section className="pg-scene pg-px">
      <header>
        <code>{version.chemin}</code>
        <div className="pg-bascule">
          <button aria-pressed={vue === 'resultat'} onClick={() => setVue('resultat')}>
            ▶ {t.exemples.resultat}
          </button>
          <button aria-pressed={vue === 'code'} onClick={() => setVue('code')}>
            {'</>'} {t.exemples.code}
          </button>
          <button onClick={() => setCle((c) => c + 1)} title={t.exemples.remonter} aria-label={t.exemples.remonter}>
            ↺
          </button>
        </div>
      </header>
      <div className="pg-scene-contenu" hidden={vue !== 'resultat'}>
        <ErrorBoundary textes={t.exemples}>
          <Suspense fallback={<p>{t.exemples.chargement}</p>}>
            <Composant key={cle} />
          </Suspense>
        </ErrorBoundary>
      </div>
      {vue === 'code' && (
        <Suspense fallback={<p>{t.exemples.chargementCode}</p>}>
          <Code source={source} />
        </Suspense>
      )}
      <p className="pg-astuce">
        {t.exemples.astuce}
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
class ErrorBoundary extends Component<
  { children: ReactNode; textes: { erreur: string; reessayer: string } },
  { erreur: Error | null }
> {
  state = { erreur: null as Error | null }
  static getDerivedStateFromError(erreur: Error) {
    return { erreur }
  }
  render() {
    if (this.state.erreur) {
      return (
        <div className="pg-erreur">
          <strong>{this.props.textes.erreur}</strong> {this.state.erreur.message}
          <button onClick={() => this.setState({ erreur: null })}>{this.props.textes.reessayer}</button>
        </div>
      )
    }
    return this.props.children
  }
}
