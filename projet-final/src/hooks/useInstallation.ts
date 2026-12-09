import { useEffect, useState } from 'react'

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

/** Proposer l'installation de la PWA avec notre propre bouton (module B-06). */
export function useInstallation() {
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
    setEvenement(null)
  }

  return {
    installable: evenement !== null,
    installee,
    ios: /iphone|ipad|ipod/i.test(navigator.userAgent),
    installer,
  }
}
