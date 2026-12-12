import { useSyncExternalStore } from 'react'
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

// Au-delà de 2000 px de large, la leçon et les exemples s'affichent côte à côte.
const GRAND_ECRAN = '(min-width: 2000px)'
function sAbonnerEcran(rappel: () => void) {
  const requete = matchMedia(GRAND_ECRAN)
  requete.addEventListener('change', rappel)
  return () => requete.removeEventListener('change', rappel)
}
function useGrandEcran() {
  return useSyncExternalStore(sAbonnerEcran, () => matchMedia(GRAND_ECRAN).matches)
}

export function PageModule({ module, onglet, exemple }: Props) {
  const t = useTextes()
  const langue = useLangue((s) => s.langue)
  const scores = useProgression((s) => s.scores)
  const contenu = contenuDe(module, langue)
  const index = modules.indexOf(module)
  const precedent = modules[index - 1]
  const suivant = modules[index + 1]

  const duo = useGrandEcran() && module.exemples.length > 0
  const ongletAffiche = duo && onglet === 'exemples' ? 'lecon' : onglet

  const onglets = duo
    ? [
        { id: 'lecon', label: t.module.onglets.duo(module.exemples.length) },
        { id: 'quiz', label: t.module.onglets.quiz(contenu.quiz.length) },
      ]
    : [
        { id: 'lecon', label: t.module.onglets.lecon },
        { id: 'exemples', label: t.module.onglets.exemples(module.exemples.length) },
        { id: 'quiz', label: t.module.onglets.quiz(contenu.quiz.length) },
      ]

  return (
    <article className="pg-module" data-duo={duo || undefined} style={couleurMonde(module.partie)}>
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
          <a key={o.id} role="tab" aria-selected={ongletAffiche === o.id} href={lien.module(module.id, o.id as 'lecon' | 'exemples' | 'quiz')}>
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
        {ongletAffiche === 'lecon' &&
          (duo ? (
            <div className="pg-duo">
              <Lecon module={module} lecon={contenu.lecon} />
              <aside>
                <Exemples module={module} selection={exemple} />
              </aside>
            </div>
          ) : (
            <Lecon module={module} lecon={contenu.lecon} />
          ))}
        {ongletAffiche === 'exemples' && <Exemples module={module} selection={exemple} />}
        {ongletAffiche === 'quiz' && <QuizInteractif key={`${module.id}-${langue}`} module={module} quiz={contenu.quiz} />}
      </div>

      <footer className="pg-module-pied">
        {precedent ? <a href={lien.module(precedent.id)}>◂ {contenuDe(precedent, langue).titre}</a> : <span />}
        {suivant && <a href={lien.module(suivant.id)}>{contenuDe(suivant, langue).titre} ▸</a>}
      </footer>
    </article>
  )
}
