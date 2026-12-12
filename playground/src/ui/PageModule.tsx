import { contenuDe, modules, type Module } from '../contenu.ts'
import { useLangue, useTextes } from '../i18n.ts'
import { moduleValide, useProgression } from '../progression.ts'
import { lien } from '../routeur.ts'
import { Exemples } from './Exemples.tsx'
import { Lecon } from './Lecon.tsx'
import { couleurMonde } from './Navigation.tsx'
import { QuizInteractif } from './QuizInteractif.tsx'

interface Props {
  module: Module
  onglet: 'lecon' | 'exemples' | 'quiz'
  exemple?: string
}

export function PageModule({ module, onglet, exemple }: Props) {
  const t = useTextes()
  const langue = useLangue((s) => s.langue)
  const scores = useProgression((s) => s.scores)
  const contenu = contenuDe(module, langue)
  const index = modules.indexOf(module)
  const precedent = modules[index - 1]
  const suivant = modules[index + 1]

  const onglets = [
    { id: 'lecon', label: t.module.onglets.lecon },
    { id: 'exemples', label: t.module.onglets.exemples(module.exemples.length) },
    { id: 'quiz', label: t.module.onglets.quiz(contenu.quiz.length) },
  ] as const

  return (
    <article className="pg-module" style={couleurMonde(module.partie)}>
      <header className="pg-module-entete">
        <span className="pg-module-numero pg-px" aria-hidden>
          {module.numero}
        </span>
        <div>
          <p className="pg-surtitre">{t.module.surtitre(t.parties[module.partie].court, module.numero)}</p>
          <h1>{contenu.titre}</h1>
        </div>
        {moduleValide(module.id, scores) && <span className="pg-tampon">{t.module.valide}</span>}
      </header>

      <div className="pg-onglets" role="tablist">
        {onglets.map((o) => (
          <a key={o.id} role="tab" aria-selected={onglet === o.id} href={lien.module(module.id, o.id)}>
            {o.label}
          </a>
        ))}
      </div>

      {!contenu.traduit && (
        <p className="pg-avis" lang={langue}>
          {t.module.pasTraduit}
        </p>
      )}

      <div className="pg-onglet-contenu" role="tabpanel" lang={contenu.traduit ? langue : 'fr'}>
        {onglet === 'lecon' && <Lecon module={module} lecon={contenu.lecon} />}
        {onglet === 'exemples' && <Exemples module={module} selection={exemple} />}
        {onglet === 'quiz' && <QuizInteractif key={`${module.id}-${langue}`} module={module} quiz={contenu.quiz} />}
      </div>

      <footer className="pg-module-pied">
        {precedent ? <a href={lien.module(precedent.id)}>◂ {contenuDe(precedent, langue).titre}</a> : <span />}
        {suivant && <a href={lien.module(suivant.id)}>{contenuDe(suivant, langue).titre} ▸</a>}
      </footer>
    </article>
  )
}
