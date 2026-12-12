import { Dialog } from 'radix-ui'
import { useState } from 'react'

export default function RadixModal() {
  const [lists, setLists] = useState(['🛒 Weekly groceries', '🎂 Lea’s birthday', '🏕️ Camping'])
  const [toDelete, setToDelete] = useState<string | null>(null)

  return (
    <div>
      <ul className="space-y-2">
        {lists.map((l) => (
          <li key={l} className="flex items-center justify-between rounded-xl bg-violet-500/10 px-4 py-2">
            {l}
            <button
              onClick={() => setToDelete(l)}
              aria-label={`Delete ${l}`}
              className="rounded-lg px-2 py-1 hover:bg-rose-500/20 focus-visible:outline-2 focus-visible:outline-rose-500"
            >
              🗑️
            </button>
          </li>
        ))}
      </ul>

      {/* Controlled modal: open when toDelete isn't null */}
      <Dialog.Root open={toDelete !== null} onOpenChange={(o) => !o && setToDelete(null)}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm data-[state=open]:animate-[fade_.2s_ease]" />
          <Dialog.Content className="fixed top-1/2 left-1/2 z-50 w-[min(90vw,400px)] -translate-x-1/2 -translate-y-1/2 rounded-2xl bg-white p-6 text-slate-900 shadow-2xl dark:bg-slate-800 dark:text-slate-100">
            <Dialog.Title className="text-lg font-bold">Delete this list?</Dialog.Title>
            <Dialog.Description className="mt-2 text-slate-500 dark:text-slate-400">
              "{toDelete}" and all its items will be deleted.
            </Dialog.Description>
            <div className="mt-6 flex justify-end gap-3">
              <Dialog.Close className="rounded-full px-4 py-2 font-semibold hover:bg-slate-500/10">Cancel</Dialog.Close>
              <button
                className="rounded-full bg-rose-600 px-4 py-2 font-semibold text-white hover:bg-rose-500"
                onClick={() => {
                  setLists((ls) => ls.filter((x) => x !== toDelete))
                  setToDelete(null)
                }}
              >
                Delete
              </button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      <style>{'@keyframes fade { from { opacity: 0 } }'}</style>
      <p className="mt-4 text-sm opacity-70">
        Test with the keyboard: Tab to 🗑️, Enter to open, Tab stays in the modal, Escape to close, and focus returns to 🗑️.
      </p>
    </div>
  )
}

// 🧪 Challenges
// 1. Delete a list using only the keyboard.
// 2. Replace Dialog with AlertDialog (also in radix-ui): what changes when clicking outside?
