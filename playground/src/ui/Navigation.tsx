import { modules, PARTIES, type Partie } from '../contenu.ts'
import { calculerXp, moduleValide, niveau, useProgression } from '../progression.ts'
import { lien } from '../routeur.ts'
import { BoutonTheme } from './BoutonTheme.tsx'

export function Navigation({ moduleCourant, onNaviguer }: { moduleCourant?: string; onNaviguer: () => void }) {
  const progression = useProgression()
  const xp = calculerXp(progression)
  const n = niveau(xp)

  return (
    <nav className="pg-nav" aria-label="Modules du cours">
      <a href={lien.accueil()} className="pg-logo" onClick={onNaviguer}>
        <span aria-hidden>⚛️</span> React 19 Academy
      </a>

      <div className="pg-xp" title={`${xp} XP`}>
        <div className="pg-xp-ligne">
          <span>
            {n.emoji} {n.nom}
          </span>
          <strong>{xp} XP</strong>
        </div>
        <div className="pg-barre" role="progressbar" aria-valuenow={Math.round(n.avancement * 100)} aria-valuemin={0} aria-valuemax={100} aria-label="Progression vers le niveau suivant">
          <div style={{ width: `${n.avancement * 100}%` }} />
        </div>
        {n.suivant && <small>Prochain niveau : {n.suivant.emoji} {n.suivant.nom} ({n.suivant.xp} XP)</small>}
      </div>

      {(Object.keys(PARTIES) as Partie[]).map((partie) => (
        <section key={partie}>
          <h2>
            {PARTIES[partie].emoji} {PARTIES[partie].titre}
          </h2>
          <ol>
            {modules
              .filter((m) => m.partie === partie)
              .map((m) => {
                const valide = moduleValide(m.id, progression.scores)
                const commence = progression.leconsLues[m.id]
                return (
                  <li key={m.id}>
                    <a
                      href={lien.module(m.id)}
                      aria-current={m.id === moduleCourant ? 'page' : undefined}
                      onClick={onNaviguer}
                    >
                      <span className="pg-etat" aria-label={valide ? 'validé' : commence ? 'commencé' : 'à faire'}>
                        {valide ? '✅' : commence ? '🟡' : '⚪'}
                      </span>
                      <span>
                        {m.numero} · {m.titre}
                      </span>
                    </a>
                  </li>
                )
              })}
          </ol>
        </section>
      ))}

      <div className="pg-nav-pied">
        <BoutonTheme />
      </div>
    </nav>
  )
}
