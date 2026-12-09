import { useEffect, useState } from 'react'

// Affiche l'indicateur seulement si le chargement dure plus de `delai`,
// et le garde au moins `minimum` ms une fois affiché : zéro clignotement.
function useIndicateurDiffere(enCours: boolean, delai = 300, minimum = 500) {
  const [visible, setVisible] = useState(false)
  const [depuis, setDepuis] = useState(0)

  useEffect(() => {
    if (enCours && !visible) {
      const t = setTimeout(() => {
        setVisible(true)
        setDepuis(Date.now())
      }, delai)
      return () => clearTimeout(t)
    }
    if (!enCours && visible) {
      const reste = Math.max(0, minimum - (Date.now() - depuis))
      const t = setTimeout(() => setVisible(false), reste)
      return () => clearTimeout(t)
    }
  }, [enCours, visible, depuis, delai, minimum])

  return visible
}

function Spinner() {
  return <span className="inline-block size-5 animate-spin rounded-full border-2 border-violet-600 border-t-transparent align-middle" />
}

export default function ChargementIntelligent() {
  const [duree, setDuree] = useState(120)
  const [enCours, setEnCours] = useState(false)
  const [resultat, setResultat] = useState(0)
  const intelligent = useIndicateurDiffere(enCours)

  function charger() {
    setEnCours(true)
    setTimeout(() => {
      setEnCours(false)
      setResultat((r) => r + 1)
    }, duree)
  }

  return (
    <div className="space-y-4">
      <label className="block">
        Durée de la requête simulée : <strong>{duree} ms</strong>
        <input type="range" min={50} max={3000} step={50} value={duree} onChange={(e) => setDuree(+e.target.value)} className="block w-full max-w-sm" />
      </label>
      <button onClick={charger} disabled={enCours} className="rounded-full bg-violet-600 px-4 py-1.5 font-semibold text-white disabled:opacity-50">
        Charger
      </button>
      <div className="grid max-w-md grid-cols-2 gap-3">
        <div className="rounded-xl bg-rose-500/10 p-3">
          <h3 className="text-sm font-bold">😵 Naïf</h3>
          <div className="mt-2 h-8">{enCours ? <Spinner /> : `Résultat n°${resultat}`}</div>
        </div>
        <div className="rounded-xl bg-emerald-500/10 p-3">
          <h3 className="text-sm font-bold">😌 Différé</h3>
          <div className="mt-2 h-8">{intelligent ? <Spinner /> : `Résultat n°${resultat}`}</div>
        </div>
      </div>
      <p className="text-sm opacity-70">
        Essaie 120 ms : le spinner naïf clignote, le différé ne s'affiche même pas. Essaie 400 ms : le différé apparaît
        et reste visible assez longtemps pour être lu.
      </p>
    </div>
  )
}

// 🧪 Défis
// 1. Remplace le spinner du mode différé par un squelette.
// 2. Pendant le chargement, garde l'ancien résultat affiché en l'atténuant (opacity) au lieu de le remplacer.
