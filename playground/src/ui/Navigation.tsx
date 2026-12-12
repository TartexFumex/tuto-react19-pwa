import type { CSSProperties } from 'react'
import { contenuDe, modules, PARTIES } from '../contenu.ts'
import { useLangue, useTextes } from '../i18n.ts'
import { calculerXp, moduleValide, niveau, useProgression } from '../progression.ts'
import { lien } from '../routeur.ts'
import { BoutonTheme } from './BoutonTheme.tsx'
import { ChoixLangue } from './ChoixLangue.tsx'

/** La couleur d'un « monde » (partie du cours), utilisée par le CSS via --pg-monde. */
export const couleurMonde = (partie: string) => ({ '--pg-monde': `var(--pg-monde-${partie})` }) as CSSProperties

export function Navigation({ moduleCourant, onNaviguer }: { moduleCourant?: string; onNaviguer: () => void }) {
  const t = useTextes()
  const langue = useLangue((s) => s.langue)
  const progression = useProgression()
  const xp = calculerXp(progression)
  const n = niveau(xp)
  const valides = modules.filter((m) => moduleValide(m.id, progression.scores)).length
  const segmentsPleins = Math.round(n.avancement * 10)

  return (
    <nav className="pg-nav" aria-label={t.nav.aria}>
      <a href={lien.accueil()} className="pg-logo" onClick={onNaviguer}>
        React 19 <span>Academy</span>
      </a>

      <div className="pg-xp pg-px">
        <div className="pg-xp-ligne">
          <span>{t.nav.niveau(n.numero)}</span>
          <strong>{xp} XP</strong>
        </div>
        <div className="pg-xp-nom">{t.niveaux[n.numero - 1]}</div>
        <div
          className="pg-barre"
          role="progressbar"
          aria-valuenow={Math.round(n.avancement * 100)}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={t.nav.progression}
        >
          {Array.from({ length: 10 }, (_, i) => (
            <span key={i} data-plein={i < segmentsPleins || undefined} />
          ))}
        </div>
        <small>
          {n.xpSuivant !== undefined && `${t.nav.prochain(t.niveaux[n.numero], n.xpSuivant)} · `}
          {t.nav.compteur(valides, modules.length)}
        </small>
      </div>

      {PARTIES.map((partie) => (
        <section key={partie} style={couleurMonde(partie)}>
          <h2>
            {t.parties[partie].court} · {t.parties[partie].titre}
          </h2>
          <ol>
            {modules
              .filter((m) => m.partie === partie)
              .map((m) => {
                const valide = moduleValide(m.id, progression.scores)
                const commence = progression.leconsLues[m.id]
                const etat = valide ? 'valide' : commence ? 'commence' : 'afaire'
                return (
                  <li key={m.id}>
                    <a href={lien.module(m.id)} aria-current={m.id === moduleCourant ? 'page' : undefined} onClick={onNaviguer}>
                      <span className="pg-etat" data-etat={etat} role="img" aria-label={t.nav.etats[etat]}>
                        {valide ? '★' : commence ? '▸' : '·'}
                      </span>
                      <span>
                        {m.numero} {contenuDe(m, langue).titre}
                      </span>
                    </a>
                  </li>
                )
              })}
          </ol>
        </section>
      ))}

      <div className="pg-nav-pied">
        <ChoixLangue />
        <BoutonTheme />
      </div>
    </nav>
  )
}
