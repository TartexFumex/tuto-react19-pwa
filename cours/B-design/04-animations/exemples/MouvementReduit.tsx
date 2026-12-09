import { motion, useReducedMotion } from 'motion/react'
import { useState } from 'react'

export default function MouvementReduit() {
  const systemeReduit = useReducedMotion() // suit la préférence du système
  const [forcer, setForcer] = useState(false)
  const reduit = systemeReduit || forcer
  const [ouvert, setOuvert] = useState(false)

  return (
    <div className="space-y-4">
      <p>
        Préférence système « réduire les animations » : <strong>{systemeReduit ? 'activée' : 'désactivée'}</strong>
      </p>
      <label className="flex items-center gap-2">
        <input type="checkbox" checked={forcer} onChange={(e) => setForcer(e.target.checked)} /> Simuler la préférence
      </label>
      <button onClick={() => setOuvert(!ouvert)} className="rounded-full bg-violet-600 px-4 py-1.5 text-white">
        {ouvert ? 'Fermer' : 'Ouvrir'} le panneau
      </button>
      <div className="relative h-32 overflow-hidden rounded-2xl bg-violet-500/10">
        <motion.div
          initial={false}
          // Mouvement normal : le panneau glisse depuis la droite.
          // Mouvement réduit : simple fondu, sans déplacement.
          animate={
            reduit
              ? { opacity: ouvert ? 1 : 0, x: ouvert ? 0 : '100%' }
              : { x: ouvert ? 0 : '100%', opacity: 1 }
          }
          transition={reduit ? { opacity: { duration: 0.2 }, x: { duration: 0 } } : { type: 'spring', stiffness: 300, damping: 30 }}
          className="absolute inset-y-0 right-0 grid w-2/3 place-items-center rounded-2xl bg-violet-600 text-white"
        >
          {reduit ? 'Fondu doux 🌫️' : 'Je glisse ! 🛝'}
        </motion.div>
      </div>
      <p className="text-sm opacity-70">
        Le sens de l'interface est conservé (le panneau apparaît), seul le mouvement est retiré. Active le réglage dans ton
        système (macOS : Accessibilité → Affichage → Réduire les animations) ou dans les outils du navigateur (Rendu → Émuler
        prefers-reduced-motion).
      </p>
    </div>
  )
}

// 🧪 Défis
// 1. Entoure toute ton application de <MotionConfig reducedMotion="user"> : Motion supprime alors
//    automatiquement les animations de transformation.
// 2. Dans l'exemple ListeAnimee, adapte les animations avec useReducedMotion.
