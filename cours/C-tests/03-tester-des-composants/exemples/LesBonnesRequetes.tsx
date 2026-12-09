import { useRef, useState } from 'react'
import { within } from '../../mini-vitest.tsx'

// La même carte, avant et après un « refactoring » purement technique :
// nouvelles classes CSS, nouvelle structure, nouveau test-id… mais même comportement.
function CarteAvant() {
  return (
    <div className="carte">
      <h3>Abonnement Pro</h3>
      <label htmlFor="email-avant">E-mail</label>
      <input id="email-avant" className="champ" placeholder="toi@exemple.fr" />
      <button className="btn-primary" data-testid="bouton-envoyer">
        S'abonner
      </button>
    </div>
  )
}

function CarteApres() {
  return (
    <section className="rounded-xl border p-3">
      <h3>Abonnement Pro</h3>
      <label>
        <span>E-mail</span>
        <input className="w-full rounded border px-2" placeholder="adresse@domaine.fr" />
      </label>
      <button className="bg-violet-600 text-white" data-testid="cta-abonnement">
        <span aria-hidden>✨</span> S'abonner
      </button>
    </section>
  )
}

type Racine = HTMLElement
const REQUETES: { code: string; conseil: string; trouver: (r: Racine) => Element | null }[] = [
  {
    code: "getByRole('button', { name: /s'abonner/i })",
    conseil: '🥇 Recommandé : rôle + nom accessible',
    trouver: (r) => within(r).queryByRole('button', { name: /s'abonner/i }),
  },
  {
    code: "getByLabelText('E-mail')",
    conseil: '🥈 Idéal pour les champs',
    trouver: (r) => within(r).queryByLabelText('E-mail'),
  },
  {
    code: "getByText(\"S'abonner\")",
    conseil: '🥉 Texte exact : fragile si le texte est découpé',
    trouver: (r) => within(r).queryByText("S'abonner"),
  },
  {
    code: "getByPlaceholderText('toi@exemple.fr')",
    conseil: '⚠️ Le placeholder change souvent',
    trouver: (r) => within(r).queryByPlaceholderText('toi@exemple.fr'),
  },
  {
    code: "getByTestId('bouton-envoyer')",
    conseil: '🆘 Dernier recours',
    trouver: (r) => within(r).queryByTestId('bouton-envoyer'),
  },
  {
    code: "container.querySelector('.btn-primary')",
    conseil: '🚫 Classe CSS : à éviter',
    trouver: (r) => r.querySelector('.btn-primary'),
  },
]

export default function LesBonnesRequetes() {
  const [refactorise, setRefactorise] = useState(false)
  const [pari, setPari] = useState<number[]>([])
  const zone = useRef<HTMLDivElement>(null)
  const [resultats, setResultats] = useState<boolean[] | null>(null)

  function refactoriser() {
    setRefactorise(true)
    // on attend le rendu de la nouvelle carte, puis on exécute chaque requête dessus
    requestAnimationFrame(() => {
      if (zone.current) setResultats(REQUETES.map((q) => q.trouver(zone.current!) !== null))
    })
  }

  return (
    <div className="space-y-3">
      <p>
        Un collègue va <strong>refactoriser</strong> cette carte : mêmes fonctionnalités, mais nouvelles classes, nouvelle structure,
        nouveau texte d'exemple. Coche les requêtes qui, selon toi, trouveront encore leur élément.
      </p>
      <div ref={zone} className="rounded-xl border border-dashed border-slate-500/40 p-3">
        {refactorise ? <CarteApres /> : <CarteAvant />}
      </div>
      <ul className="space-y-1">
        {REQUETES.map((q, i) => {
          const survit = resultats?.[i]
          return (
            <li key={q.code} className="flex flex-wrap items-center gap-2">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  disabled={refactorise}
                  checked={pari.includes(i)}
                  onChange={(e) => setPari(e.target.checked ? [...pari, i] : pari.filter((p) => p !== i))}
                />
                <code>{q.code}</code>
              </label>
              {resultats && (
                <span className="text-sm">
                  {survit ? '✅ survit' : '💥 cassée'} {pari.includes(i) === survit ? '· bien vu !' : '· raté'} <em className="opacity-70">({q.conseil})</em>
                </span>
              )}
            </li>
          )
        })}
      </ul>
      {refactorise ? (
        <p>
          <strong>
            Score : {REQUETES.filter((_, i) => pari.includes(i) === resultats?.[i]).length} / {REQUETES.length}
          </strong>{' '}
          <button
            onClick={() => {
              setRefactorise(false)
              setResultats(null)
              setPari([])
            }}
          >
            Rejouer
          </button>
        </p>
      ) : (
        <button onClick={refactoriser}>🔧 Refactoriser !</button>
      )}
    </div>
  )
}

// 🧪 Défis
// 1. Pourquoi getByText("S'abonner") casse-t-il alors que le bouton affiche toujours ce texte ? (indice : l'emoji dans un <span>)
// 2. Comment getByLabelText trouve-t-il le champ dans la version « après », sans htmlFor ?
// 3. Ajoute une requête getByRole('heading', { name: 'Abonnement Pro' }) : survit-elle ?
