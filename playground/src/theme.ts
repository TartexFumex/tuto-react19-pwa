import { useEffect, useState } from 'react'

// Le hook de thème du playground. Sa construction pas à pas est le sujet
// du module B-02 « Thèmes clair / sombre ».
export type ChoixTheme = 'clair' | 'sombre' | 'systeme'

const requete = matchMedia('(prefers-color-scheme: dark)')

function appliquer(choix: ChoixTheme) {
  const sombre = choix === 'sombre' || (choix === 'systeme' && requete.matches)
  document.documentElement.dataset.theme = sombre ? 'sombre' : 'clair'
}

export function useTheme() {
  const [choix, setChoix] = useState<ChoixTheme>(
    () => (localStorage.getItem('theme') as ChoixTheme | null) ?? 'systeme',
  )

  useEffect(() => {
    localStorage.setItem('theme', choix)
    appliquer(choix)
    if (choix !== 'systeme') return
    const surChangement = () => appliquer('systeme')
    requete.addEventListener('change', surChangement)
    return () => requete.removeEventListener('change', surChangement)
  }, [choix])

  return [choix, setChoix] as const
}
