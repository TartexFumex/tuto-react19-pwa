import { motion } from 'motion/react'

// Un état vide qui invite à agir (module B-05).
export function EtatVide() {
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mt-10 text-center">
      <motion.div
        className="text-7xl"
        animate={{ rotate: [0, -8, 8, -4, 0] }}
        transition={{ duration: 1.2, delay: 0.3 }}
        aria-hidden
      >
        🛒
      </motion.div>
      <h2 className="mt-3 text-xl font-bold">Ta liste est vide</h2>
      <p className="mt-1 text-texte-doux">Ajoute ton premier article ci-dessus. Ça marche même sans réseau !</p>
    </motion.div>
  )
}
