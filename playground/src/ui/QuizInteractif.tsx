import { useState } from 'react'
import hljs from 'highlight.js/lib/core'
import type { Quiz } from '../../../cours/types.ts'
import type { Module } from '../contenu.ts'
import { useTextes } from '../i18n.ts'
import { SEUIL_REUSSITE, useProgression } from '../progression.ts'
import { lien } from '../routeur.ts'
import { Confettis } from './Confettis.tsx'

const LETTRES = ['A', 'B', 'C', 'D', 'E']

export function QuizInteractif({ module, quiz }: { module: Module; quiz: Quiz }) {
  const t = useTextes()
  const enregistrerScore = useProgression((s) => s.enregistrerScore)
  const meilleur = useProgression((s) => s.scores[module.id])
  const [index, setIndex] = useState(0)
  const [choisie, setChoisie] = useState<number | null>(null)
  const [reponses, setReponses] = useState<boolean[]>([])

  const total = quiz.length
  if (total === 0) return <p>{t.quiz.aucun}</p>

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
        <h2>{score === total ? t.quiz.sansFaute : reussi ? t.quiz.valide : t.quiz.effort}</h2>
        <p>
          {reussi ? t.quiz.gain(score * 10) : t.quiz.seuil(Math.ceil(total * SEUIL_REUSSITE))}
          {meilleur !== undefined && t.quiz.meilleur(meilleur, total)}
        </p>
        <div className="pg-hero-actions">
          <button
            className="pg-bouton"
            onClick={() => {
              setIndex(0)
              setReponses([])
            }}
          >
            ↺ {t.quiz.recommencer}
          </button>
          {!reussi && (
            <a className="pg-bouton" href={lien.module(module.id)}>
              {t.quiz.relire}
            </a>
          )}
        </div>
      </div>
    )
  }

  const q = quiz[index]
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
    <div className="pg-quiz pg-px">
      <ol className="pg-quiz-points" aria-label={t.quiz.avancement}>
        {quiz.map((_, i) => (
          <li
            key={i}
            data-etat={reponses[i] === undefined ? (i === index ? 'courant' : 'futur') : reponses[i] ? 'juste' : 'faux'}
          />
        ))}
      </ol>
      <p className="pg-surtitre">{t.quiz.question(index + 1, total)}</p>
      <h2>{q.question}</h2>
      {q.code && (
        <pre className="pg-code">
          <code
            className="hljs"
            dangerouslySetInnerHTML={{ __html: hljs.highlight(q.code, { language: 'typescript' }).value }}
          />
        </pre>
      )}
      <div className="pg-choix" role="group" aria-label={t.quiz.reponses}>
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
          <strong>{juste ? t.quiz.bravo[index % t.quiz.bravo.length] : t.quiz.oups[index % t.quiz.oups.length]}</strong>
          <p>{q.explication}</p>
          <button className="pg-bouton pg-bouton-principal" onClick={suivante} autoFocus>
            {index + 1 < total ? `${t.quiz.suivante} ▸` : `${t.quiz.score} ▸`}
          </button>
        </div>
      )}
    </div>
  )
}
