import { useLiveQuery } from 'dexie-react-hooks'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'
import { restaurer, retirerArticlesPris, supprimerArticle } from '../actions.ts'
import { Confettis } from '../composants/Confettis.tsx'
import { EtatVide } from '../composants/EtatVide.tsx'
import { FormulaireAjout } from '../composants/FormulaireAjout.tsx'
import { LigneArticle } from '../composants/LigneArticle.tsx'
import { db } from '../db.ts'
import { RAYONS, type Article, type Rayon } from '../types.ts'

export function PageListe() {
  // La liste est lue dans IndexedDB et se met à jour toute seule (module A-09).
  const articles = useLiveQuery(() => db.articles.where('supprime').equals(0).sortBy('modifieLe'), [])
  const [fete, setFete] = useState(false)
  const toutPrisAvant = useRef(false)

  const aPrendre = articles?.filter((a) => !a.pris) ?? []
  const dansLePanier = articles?.filter((a) => a.pris) ?? []
  const toutPris = !!articles && articles.length > 0 && aPrendre.length === 0

  // 🎉 quand le dernier article passe dans le panier
  useEffect(() => {
    if (toutPris && !toutPrisAvant.current) {
      setFete(true)
      const t = setTimeout(() => setFete(false), 2500)
      toutPrisAvant.current = true
      return () => clearTimeout(t)
    }
    toutPrisAvant.current = toutPris
  }, [toutPris])

  // Annuler plutôt que confirmer (module B-05)
  function supprimer(article: Article) {
    supprimerArticle(article)
    toast(`${article.nom} supprimé`, { action: { label: 'Annuler', onClick: () => restaurer([article]) } })
  }

  async function viderPanier() {
    const retires = await retirerArticlesPris()
    toast(`${retires.length} article${retires.length > 1 ? 's' : ''} retiré${retires.length > 1 ? 's' : ''}`, {
      action: { label: 'Annuler', onClick: () => restaurer(retires) },
    })
  }

  // Regroupement par rayon, dans l'ordre des rayons
  const parRayon = Object.groupBy(aPrendre, (a) => a.rayon) as Partial<Record<Rayon, Article[]>>

  return (
    <div className="space-y-5">
      <title>{aPrendre.length > 0 ? `Courses (${aPrendre.length})` : 'Courses'}</title>
      <FormulaireAjout />

      {articles === undefined ? null : articles.length === 0 ? (
        <EtatVide />
      ) : (
        <>
          {toutPris && (
            <motion.p initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="rounded-carte bg-emerald-500/15 p-4 text-center font-semibold text-emerald-700 dark:text-emerald-300">
              🎉 Tout est dans le panier, bravo !
            </motion.p>
          )}

          {(Object.keys(RAYONS) as Rayon[])
            .filter((r) => parRayon[r]?.length)
            .map((r) => (
              <section key={r} aria-labelledby={`rayon-${r}`}>
                <h2 id={`rayon-${r}`} className="mb-2 px-1 text-sm font-bold tracking-wide text-texte-doux uppercase">
                  {RAYONS[r].emoji} {RAYONS[r].nom}
                </h2>
                <ul className="space-y-2">
                  <AnimatePresence initial={false} mode="popLayout">
                    {parRayon[r]!.map((a) => (
                      <LigneArticle key={a.id} article={a} onSupprimer={supprimer} />
                    ))}
                  </AnimatePresence>
                </ul>
              </section>
            ))}

          {dansLePanier.length > 0 && (
            <section aria-labelledby="panier">
              <div className="mb-2 flex items-center justify-between px-1">
                <h2 id="panier" className="text-sm font-bold tracking-wide text-texte-doux uppercase">
                  ✅ Dans le panier ({dansLePanier.length})
                </h2>
                <button onClick={viderPanier} className="rounded-full px-3 py-1 text-sm font-semibold text-accent hover:bg-accent-doux">
                  Retirer de la liste
                </button>
              </div>
              <ul className="space-y-2">
                <AnimatePresence initial={false} mode="popLayout">
                  {dansLePanier.map((a) => (
                    <LigneArticle key={a.id} article={a} onSupprimer={supprimer} />
                  ))}
                </AnimatePresence>
              </ul>
            </section>
          )}
        </>
      )}
      {fete && <Confettis />}
    </div>
  )
}
