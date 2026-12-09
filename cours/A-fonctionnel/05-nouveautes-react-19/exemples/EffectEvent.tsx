import { useEffect, useEffectEvent, useState } from 'react'

// Une fausse "connexion" à un salon de discussion.
function connecter(salon: string, journal: (m: string) => void) {
  journal(`🔌 Connexion à #${salon}…`)
  const t = setTimeout(() => journal(`✅ Connecté à #${salon}`), 600)
  return () => {
    clearTimeout(t)
    journal(`👋 Déconnexion de #${salon}`)
  }
}

export default function EffectEvent() {
  const [salon, setSalon] = useState('general')
  const [emoji, setEmoji] = useState('🙂')
  const [journal, setJournal] = useState<string[]>([])

  // Lit toujours la DERNIÈRE valeur d'emoji, sans être une dépendance de l'effet.
  const ecrire = useEffectEvent((message: string) => {
    setJournal((j) => [...j.slice(-7), `${emoji} ${message}`])
  })

  useEffect(() => {
    return connecter(salon, (m) => ecrire(m))
  }, [salon]) // ✅ changer l'emoji ne provoque pas de reconnexion

  return (
    <div>
      <label>
        Salon :{' '}
        <select value={salon} onChange={(e) => setSalon(e.target.value)}>
          <option value="general">#general</option>
          <option value="react">#react</option>
          <option value="pwa">#pwa</option>
        </select>
      </label>{' '}
      <label>
        Humeur :{' '}
        <select value={emoji} onChange={(e) => setEmoji(e.target.value)}>
          <option>🙂</option>
          <option>🚀</option>
          <option>🐢</option>
        </select>
      </label>
      <pre style={{ background: '#0001', padding: 8, borderRadius: 8, minHeight: 120 }}>{journal.join('\n')}</pre>
    </div>
  )
}

// 🧪 Défis
// 1. Change l'humeur : le journal ne montre pas de reconnexion. Change le salon : il en montre une.
// 2. Remplace `ecrire` par une fonction normale utilisant `emoji` et ajoute emoji aux dépendances.
//    Que se passe-t-il maintenant quand tu changes d'humeur ?
