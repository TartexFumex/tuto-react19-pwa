import { useState } from 'react'
import hljs from 'highlight.js/lib/core'
import type { Module } from '../contenu.ts'
import { SEUIL_REUSSITE, useProgression } from '../progression.ts'
import { lien } from '../routeur.ts'
import { Confettis } from './Confettis.tsx'

const LETTRES = ['A', 'B', 'C', 'D', 'E']
const BRAVO = ['Bien vu ! 🎉', 'Exact ! 🙌', 'Parfait ! ✨', 'Yes ! 💪', 'Bonne réponse ! 🧠']
const OUPS = ['Raté, mais tu progresses 😉', 'Pas tout à fait… 🤔', 'Presque ! 👀']

export function QuizInteractif({ module }: { module: Module }) {
  const enregistrerScore = useProgression((s) => s.enregistrerScore)
  const meilleur = useProgression((s) => s.scores[module.id])
  const [index, setIndex] = useState(0)
  const [choisie, setChoisie] = useState<number | null>(null)
  const [reponses, setReponses] = useState<boolean[]>([])

  const total = module.quiz.length
  if (total === 0) return <p>Pas de quiz pour ce module.</p>

  const termine = reponses.length === total && choisie === null
  const score = reponses.filter(Boolean).length

  if (termine) {
    const reussi = score / total >= SEUIL_REUSSITE
    return (
      <div className="pg-quiz-fin">
        {reussi && <Confettis />}
        <p className="pg-quiz-score">
          {score}/{total}
        </p>
        <h2>{score === total ? 'Sans faute ! 🏆' : reussi ? 'Module validé ! 🎉' : 'Encore un petit effort 💪'}</h2>
        <p>
          {reussi
            ? `Tu gagnes ${score * 10} XP.`
            : `Il faut ${Math.ceil(total * SEUIL_REUSSITE)} bonnes réponses pour valider. Relis la leçon et retente ta chance !`}
          {meilleur !== undefined && ` Meilleur score : ${meilleur}/${total}.`}
        </p>
        <div className="pg-hero-actions">
          <button
            className="pg-bouton"
            onClick={() => {
              setIndex(0)
              setReponses([])
            }}
          >
            🔁 Recommencer
          </button>
          {!reussi && (
            <a className="pg-bouton" href={lien.module(module.id)}>
              📖 Relire la leçon
            </a>
          )}
        </div>
      </div>
    )
  }

  const q = module.quiz[index]
  const repondu = choisie !== null
  const juste = choisie === q.bonne

  function choisir(i: number) {
    if (repondu) return
    setChoisie(i)
    const nouvelles = [...reponses, i === q.bonne]
    setReponses(nouvelles)
    if (nouvelles.length === total) enregistrerScore(module.id, nouvelles.filter(Boolean).length)
  }

  function suivante() {
    setChoisie(null)
    if (index + 1 < total) setIndex(index + 1)
  }

  return (
    <div className="pg-quiz">
      <ol className="pg-quiz-points" aria-label="Avancement du quiz">
        {module.quiz.map((_, i) => (
          <li
            key={i}
            data-etat={reponses[i] === undefined ? (i === index ? 'courant' : 'futur') : reponses[i] ? 'juste' : 'faux'}
          />
        ))}
      </ol>
      <p className="pg-surtitre">
        Question {index + 1} / {total}
      </p>
      <h2>{q.question}</h2>
      {q.code && (
        <pre className="pg-code">
          <code
            className="hljs"
            dangerouslySetInnerHTML={{ __html: hljs.highlight(q.code, { language: 'typescript' }).value }}
          />
        </pre>
      )}
      <div className="pg-choix" role="group" aria-label="Réponses possibles">
        {q.choix.map((c, i) => (
          <button
            key={i}
            onClick={() => choisir(i)}
            disabled={repondu && i !== choisie && i !== q.bonne}
            data-etat={!repondu ? undefined : i === q.bonne ? 'juste' : i === choisie ? 'faux' : undefined}
          >
            <span className="pg-lettre">{LETTRES[i]}</span>
            <span>{c}</span>
          </button>
        ))}
      </div>
      {repondu && (
        <div className="pg-feedback" data-etat={juste ? 'juste' : 'faux'} role="status">
          <strong>
            {juste ? BRAVO[index % BRAVO.length] : OUPS[index % OUPS.length]}
          </strong>
          <p>{q.explication}</p>
          <button className="pg-bouton pg-bouton-principal" onClick={suivante} autoFocus>
            {index + 1 < total ? 'Question suivante →' : 'Voir mon score 🏁'}
          </button>
        </div>
      )}
    </div>
  )
}
