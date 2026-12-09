import { modules, PARTIES, type Partie } from '../contenu.ts'
import { calculerXp, moduleValide, niveau, useProgression } from '../progression.ts'
import { lien } from '../routeur.ts'

export function Accueil() {
  const progression = useProgression()
  const xp = calculerXp(progression)
  const n = niveau(xp)
  const valides = modules.filter((m) => moduleValide(m.id, progression.scores)).length
  const prochain =
    modules.find((m) => !moduleValide(m.id, progression.scores)) ?? modules[0]

  return (
    <div className="pg-accueil">
      <header className="pg-hero">
        <p className="pg-surtitre">Cours interactif · TypeScript · 100 % en français</p>
        <h1>
          Apprends <span className="pg-degrade">React 19</span> en construisant une PWA qui marche
          même sans réseau
        </h1>
        <p>
          Chaque module contient une leçon courte, des exemples vivants que tu peux modifier dans ton
          éditeur, et un quiz pour gagner de l'XP. Valide un module en obtenant au moins 80 % au quiz.
        </p>
        <div className="pg-hero-actions">
          <a className="pg-bouton pg-bouton-principal" href={lien.module(prochain.id)}>
            {valides === 0 ? '🚀 Commencer' : `▶️ Continuer : ${prochain.titre}`}
          </a>
          <span className="pg-badge">
            {n.emoji} {n.nom} · {xp} XP · {valides}/{modules.length} modules validés
          </span>
        </div>
      </header>

      {(Object.keys(PARTIES) as Partie[]).map((partie) => (
        <section key={partie} className="pg-partie">
          <h2>
            {PARTIES[partie].emoji} {PARTIES[partie].titre}
          </h2>
          <p>{PARTIES[partie].sousTitre}</p>
          <div className="pg-cartes">
            {modules
              .filter((m) => m.partie === partie)
              .map((m) => {
                const valide = moduleValide(m.id, progression.scores)
                const score = progression.scores[m.id]
                return (
                  <a key={m.id} href={lien.module(m.id)} className="pg-carte" data-valide={valide || undefined}>
                    <span className="pg-carte-emoji" aria-hidden>
                      {m.emoji}
                    </span>
                    <span className="pg-carte-numero">Module {m.numero}</span>
                    <strong>{m.titre}</strong>
                    <span className="pg-carte-meta">
                      {m.exemples.length} exemple{m.exemples.length > 1 ? "s" : ""} · {m.quiz.length} questions
                      {score !== undefined && ` · meilleur score ${score}/${m.quiz.length}`}
                    </span>
                    {valide && <span className="pg-tampon">Validé ✅</span>}
                  </a>
                )
              })}
          </div>
        </section>
      ))}

      <section className="pg-partie">
        <h2>🛒 Projet final</h2>
        <p>
          Une liste de courses installable qui fonctionne hors ligne et se synchronise toute seule. Il se
          trouve dans le dossier <code>projet-final/</code> : lance-le avec <code>npm run projet</code>.
        </p>
        {import.meta.env.VITE_URL_PROJET && (
          <a className="pg-bouton pg-bouton-principal" href={import.meta.env.VITE_URL_PROJET} style={{ marginTop: '1rem' }}>
            🛒 Essayer la version en ligne
          </a>
        )}
      </section>

      <footer className="pg-pied">
        <button
          className="pg-lien-discret"
          onClick={() => {
            if (confirm('Effacer toute ta progression ?')) progression.reinitialiser()
          }}
        >
          Réinitialiser ma progression
        </button>
      </footer>
    </div>
  )
}
