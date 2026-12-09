import { useEffect, useState } from 'react'

// Ce type n'est pas (encore) dans la bibliothèque DOM de TypeScript : on le décrit.
interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

function useInstallation() {
  const [evenement, setEvenement] = useState<BeforeInstallPromptEvent | null>(null)
  const [installee, setInstallee] = useState(() => matchMedia('(display-mode: standalone)').matches)

  useEffect(() => {
    const surPrompt = (e: Event) => {
      e.preventDefault()
      setEvenement(e as BeforeInstallPromptEvent)
    }
    const surInstallation = () => setInstallee(true)
    window.addEventListener('beforeinstallprompt', surPrompt)
    window.addEventListener('appinstalled', surInstallation)
    return () => {
      window.removeEventListener('beforeinstallprompt', surPrompt)
      window.removeEventListener('appinstalled', surInstallation)
    }
  }, [])

  async function installer() {
    if (!evenement) return
    await evenement.prompt()
    const { outcome } = await evenement.userChoice
    setEvenement(null)
    return outcome
  }

  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent)
  return { installable: evenement !== null, installee, ios, installer }
}

export default function BoutonInstallation() {
  const { installable, installee, ios, installer } = useInstallation()
  const [simuler, setSimuler] = useState<'auto' | 'android' | 'ios'>('auto')

  const mode = simuler === 'auto' ? (installee ? 'installee' : ios ? 'ios' : installable ? 'android' : 'rien') : simuler

  return (
    <div className="max-w-sm space-y-4">
      <div className="flex flex-wrap gap-1 text-sm">
        Aperçu :
        {(['auto', 'android', 'ios'] as const).map((s) => (
          <button key={s} onClick={() => setSimuler(s)} aria-pressed={simuler === s} className="rounded-full bg-violet-500/10 px-3 aria-pressed:bg-violet-600 aria-pressed:text-white">
            {s === 'auto' ? 'Ce navigateur' : s === 'android' ? 'Chrome / Android' : 'iPhone'}
          </button>
        ))}
      </div>

      {mode === 'installee' && <p>✅ L'application est déjà installée : on ne propose rien.</p>}
      {mode === 'rien' && (
        <p className="text-sm opacity-70">
          Ce navigateur n'a pas (encore) signalé que la page était installable. C'est normal ici : le playground n'est pas une
          PWA. Le projet final, lui, l'est !
        </p>
      )}
      {mode === 'android' && (
        <div className="flex items-center gap-3 rounded-2xl bg-violet-600 p-4 text-white shadow-lg">
          <span className="text-3xl">📲</span>
          <div className="flex-1">
            <strong>Installer « Courses »</strong>
            <p className="text-sm opacity-90">Accès direct depuis l'écran d'accueil, même hors ligne.</p>
          </div>
          <button onClick={() => installer()} className="h-11 rounded-full bg-white px-4 font-semibold text-violet-700">
            Installer
          </button>
        </div>
      )}
      {mode === 'ios' && (
        <div className="rounded-2xl bg-slate-100 p-4 text-slate-900 shadow">
          <strong>Installer sur ton iPhone</strong>
          <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm">
            <li>
              Touche <span className="rounded bg-white px-1">⬆️ Partager</span> en bas de Safari
            </li>
            <li>
              Choisis <span className="rounded bg-white px-1">➕ Sur l'écran d'accueil</span>
            </li>
            <li>Valide avec « Ajouter »</li>
          </ol>
        </div>
      )}
    </div>
  )
}

// 🧪 Défis
// 1. N'affiche la proposition qu'après la 3e visite (compteur dans localStorage).
// 2. Ajoute un bouton "Plus tard" qui masque la carte pendant 7 jours.
