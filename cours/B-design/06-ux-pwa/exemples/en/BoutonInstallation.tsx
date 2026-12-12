import { useEffect, useState } from 'react'

// This type isn't (yet) in TypeScript's DOM library: we describe it.
interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

function useInstall() {
  const [event, setEvent] = useState<BeforeInstallPromptEvent | null>(null)
  const [installed, setInstalled] = useState(() => matchMedia('(display-mode: standalone)').matches)

  useEffect(() => {
    const onPrompt = (e: Event) => {
      e.preventDefault()
      setEvent(e as BeforeInstallPromptEvent)
    }
    const onInstalled = () => setInstalled(true)
    window.addEventListener('beforeinstallprompt', onPrompt)
    window.addEventListener('appinstalled', onInstalled)
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt)
      window.removeEventListener('appinstalled', onInstalled)
    }
  }, [])

  async function install() {
    if (!event) return
    await event.prompt()
    const { outcome } = await event.userChoice
    setEvent(null)
    return outcome
  }

  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent)
  return { installable: event !== null, installed, ios, install }
}

export default function BoutonInstallation() {
  const { installable, installed, ios, install } = useInstall()
  const [simulate, setSimulate] = useState<'auto' | 'android' | 'ios'>('auto')

  const mode = simulate === 'auto' ? (installed ? 'installed' : ios ? 'ios' : installable ? 'android' : 'none') : simulate

  return (
    <div className="max-w-sm space-y-4">
      <div className="flex flex-wrap gap-1 text-sm">
        Preview:
        {(['auto', 'android', 'ios'] as const).map((s) => (
          <button key={s} onClick={() => setSimulate(s)} aria-pressed={simulate === s} className="rounded-full bg-violet-500/10 px-3 aria-pressed:bg-violet-600 aria-pressed:text-white">
            {s === 'auto' ? 'This browser' : s === 'android' ? 'Chrome / Android' : 'iPhone'}
          </button>
        ))}
      </div>

      {mode === 'installed' && <p>✅ The app is already installed: we don't offer anything.</p>}
      {mode === 'none' && (
        <p className="text-sm opacity-70">
          This browser hasn't (yet) reported that the page is installable. That's normal here: the playground isn't a PWA.
          The final project is!
        </p>
      )}
      {mode === 'android' && (
        <div className="flex items-center gap-3 rounded-2xl bg-violet-600 p-4 text-white shadow-lg">
          <span className="text-3xl">📲</span>
          <div className="flex-1">
            <strong>Install "Courses"</strong>
            <p className="text-sm opacity-90">Straight from the home screen, even offline.</p>
          </div>
          <button onClick={() => install()} className="h-11 rounded-full bg-white px-4 font-semibold text-violet-700">
            Install
          </button>
        </div>
      )}
      {mode === 'ios' && (
        <div className="rounded-2xl bg-slate-100 p-4 text-slate-900 shadow">
          <strong>Install on your iPhone</strong>
          <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm">
            <li>
              Tap <span className="rounded bg-white px-1">⬆️ Share</span> at the bottom of Safari
            </li>
            <li>
              Choose <span className="rounded bg-white px-1">➕ Add to Home Screen</span>
            </li>
            <li>Confirm with "Add"</li>
          </ol>
        </div>
      )}
    </div>
  )
}

// 🧪 Challenges
// 1. Only show the offer after the 3rd visit (counter in localStorage).
// 2. Add a "Later" button that hides the card for 7 days.
