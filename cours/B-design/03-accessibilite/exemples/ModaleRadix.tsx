import { Dialog } from 'radix-ui'
import { useState } from 'react'

export default function ModaleRadix() {
  const [listes, setListes] = useState(['🛒 Courses de la semaine', '🎂 Anniversaire de Léa', '🏕️ Camping'])
  const [aSupprimer, setASupprimer] = useState<string | null>(null)

  return (
    <div>
      <ul className="space-y-2">
        {listes.map((l) => (
          <li key={l} className="flex items-center justify-between rounded-xl bg-violet-500/10 px-4 py-2">
            {l}
            <button
              onClick={() => setASupprimer(l)}
              aria-label={`Supprimer ${l}`}
              className="rounded-lg px-2 py-1 hover:bg-rose-500/20 focus-visible:outline-2 focus-visible:outline-rose-500"
            >
              🗑️
            </button>
          </li>
        ))}
      </ul>

      {/* Modale contrôlée : ouverte quand aSupprimer n'est pas null */}
      <Dialog.Root open={aSupprimer !== null} onOpenChange={(o) => !o && setASupprimer(null)}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm data-[state=open]:animate-[fondu_.2s_ease]" />
          <Dialog.Content className="fixed top-1/2 left-1/2 z-50 w-[min(90vw,400px)] -translate-x-1/2 -translate-y-1/2 rounded-2xl bg-white p-6 text-slate-900 shadow-2xl dark:bg-slate-800 dark:text-slate-100">
            <Dialog.Title className="text-lg font-bold">Supprimer cette liste ?</Dialog.Title>
            <Dialog.Description className="mt-2 text-slate-500 dark:text-slate-400">
              « {aSupprimer} » et tous ses articles seront supprimés.
            </Dialog.Description>
            <div className="mt-6 flex justify-end gap-3">
              <Dialog.Close className="rounded-full px-4 py-2 font-semibold hover:bg-slate-500/10">Annuler</Dialog.Close>
              <button
                className="rounded-full bg-rose-600 px-4 py-2 font-semibold text-white hover:bg-rose-500"
                onClick={() => {
                  setListes((ls) => ls.filter((x) => x !== aSupprimer))
                  setASupprimer(null)
                }}
              >
                Supprimer
              </button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      <style>{'@keyframes fondu { from { opacity: 0 } }'}</style>
      <p className="mt-4 text-sm opacity-70">
        Teste au clavier : Tab jusqu'à 🗑️, Entrée pour ouvrir, Tab reste dans la modale, Échap pour fermer, et le focus revient sur 🗑️.
      </p>
    </div>
  )
}

// 🧪 Défis
// 1. Supprime une liste au clavier uniquement.
// 2. Remplace Dialog par AlertDialog (aussi dans radix-ui) : quelle différence au clic à l'extérieur ?
