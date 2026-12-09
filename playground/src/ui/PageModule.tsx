import { modules, type Module } from '../contenu.ts'
import { moduleValide, useProgression } from '../progression.ts'
import { lien } from '../routeur.ts'
import { Exemples } from './Exemples.tsx'
import { Lecon } from './Lecon.tsx'
import { QuizInteractif } from './QuizInteractif.tsx'

interface Props {
  module: Module
  onglet: 'lecon' | 'exemples' | 'quiz'
  exemple?: string
}

export function PageModule({ module, onglet, exemple }: Props) {
  const scores = useProgression((s) => s.scores)
  const index = modules.indexOf(module)
  const precedent = modules[index - 1]
  const suivant = modules[index + 1]

  const onglets = [
    { id: 'lecon', label: '📖 Leçon' },
    { id: 'exemples', label: `🧪 Exemples (${module.exemples.length})` },
    { id: 'quiz', label: `🎯 Quiz (${module.quiz.length})` },
  ] as const

  return (
    <article className="pg-module">
      <header className="pg-module-entete">
        <span className="pg-module-emoji" aria-hidden>
          {module.emoji}
        </span>
        <div>
          <p className="pg-surtitre">
            {module.partie === 'A-fonctionnel' ? 'Partie A · Fonctionnel' : 'Partie B · Design'} · Module{' '}
            {module.numero}
          </p>
          <h1>{module.titre}</h1>
        </div>
        {moduleValide(module.id, scores) && <span className="pg-tampon">Validé ✅</span>}
      </header>

      <div className="pg-onglets" role="tablist">
        {onglets.map((o) => (
          <a
            key={o.id}
            role="tab"
            aria-selected={onglet === o.id}
            href={lien.module(module.id, o.id)}
          >
            {o.label}
          </a>
        ))}
      </div>

      <div className="pg-onglet-contenu" role="tabpanel">
        {onglet === 'lecon' && <Lecon module={module} />}
        {onglet === 'exemples' && <Exemples module={module} selection={exemple} />}
        {onglet === 'quiz' && <QuizInteractif key={module.id} module={module} />}
      </div>

      <footer className="pg-module-pied">
        {precedent ? <a href={lien.module(precedent.id)}>← {precedent.titre}</a> : <span />}
        {suivant && <a href={lien.module(suivant.id)}>{suivant.titre} →</a>}
      </footer>
    </article>
  )
}
