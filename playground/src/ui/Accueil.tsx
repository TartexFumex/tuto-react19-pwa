import { contenuDe, modules, PARTIES } from '../contenu.ts'
import { useLangue, useTextes } from '../i18n.ts'
import { calculerXp, moduleValide, useProgression } from '../progression.ts'
import { lien } from '../routeur.ts'
import { couleurMonde } from './Navigation.tsx'

export function Accueil() {
  const t = useTextes()
  const langue = useLangue((s) => s.langue)
  const progression = useProgression()
  const xp = calculerXp(progression)
  const valides = modules.filter((m) => moduleValide(m.id, progression.scores)).length
  const prochain = modules.find((m) => !moduleValide(m.id, progression.scores)) ?? modules[0]

  return (
    <div className="pg-accueil">
      <header className="pg-hero">
        <p className="pg-surtitre">{t.accueil.surtitre}</p>
        <h1>
          {t.accueil.titreAvant}
          <span className="pg-or">React 19</span>
          {t.accueil.titreApres}
        </h1>
        <p>{t.accueil.intro}</p>
        <div className="pg-hero-actions">
          <a className="pg-bouton pg-bouton-principal" href={lien.module(prochain.id)}>
            ▶ {valides === 0 && !progression.leconsLues[prochain.id] ? t.accueil.commencer : t.accueil.continuer(`${prochain.partie[0]}-${prochain.numero}`)}
          </a>
          <span className="pg-start" aria-hidden>
            {t.accueil.start}
            <span className="pg-clignote">_</span>
          </span>
        </div>
        <p className="pg-badge">{t.accueil.statut(xp, valides, modules.length)}</p>
      </header>

      {PARTIES.map((partie) => (
        <section key={partie} className="pg-partie" style={couleurMonde(partie)}>
          <h2>
            {t.parties[partie].court} · {t.parties[partie].titre}
          </h2>
          <p>{t.parties[partie].sousTitre}</p>
          <div className="pg-cartes">
            {modules
              .filter((m) => m.partie === partie)
              .map((m) => {
                const valide = moduleValide(m.id, progression.scores)
                const score = progression.scores[m.id]
                const { titre, quiz } = contenuDe(m, langue)
                const etat = valide ? 'valide' : m === prochain ? 'courant' : 'afaire'
                return (
                  <a key={m.id} href={lien.module(m.id)} className="pg-carte pg-px" data-etat={etat}>
                    <span className="pg-carte-haut">
                      {m.numero}
                      <small>{t.accueil.etats[etat]}</small>
                    </span>
                    <strong>{titre}</strong>
                    <span className="pg-carte-meta">
                      {t.accueil.meta(m.exemples.length, quiz.length)}
                      {score !== undefined && ` · ${t.accueil.meilleur(score, quiz.length)}`}
                    </span>
                  </a>
                )
              })}
          </div>
        </section>
      ))}

      <section className="pg-partie" style={couleurMonde('B-design')}>
        <h2>{t.accueil.projetTitre}</h2>
        <p>{t.accueil.projetTexte}</p>
        {import.meta.env.VITE_URL_PROJET && (
          <a className="pg-bouton pg-bouton-principal" href={import.meta.env.VITE_URL_PROJET}>
            ▶ {t.accueil.projetBouton}
          </a>
        )}
      </section>

      <footer className="pg-pied">
        <button
          className="pg-lien-discret"
          onClick={() => {
            if (confirm(t.accueil.confirmer)) progression.reinitialiser()
          }}
        >
          {t.accueil.reinitialiser}
        </button>
      </footer>
    </div>
  )
}
