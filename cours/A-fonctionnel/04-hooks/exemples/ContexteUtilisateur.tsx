import { createContext, use, useContext, useState } from 'react'

interface Utilisateur {
  nom: string
  avatar: string
}

interface ValeurSession {
  utilisateur: Utilisateur | null
  connecter: (u: Utilisateur) => void
  deconnecter: () => void
}

// La valeur par défaut est utilisée si aucun fournisseur n'est présent au-dessus.
const SessionContext = createContext<ValeurSession | null>(null)

// Un petit hook pour consommer le contexte avec une erreur claire.
function useSession() {
  const session = useContext(SessionContext)
  if (!session) throw new Error('useSession doit être utilisé dans <SessionProvider>')
  return session
}

function SessionProvider({ children }: { children: React.ReactNode }) {
  const [utilisateur, setUtilisateur] = useState<Utilisateur | null>(null)
  // React 19 : <SessionContext value={…}> remplace <SessionContext.Provider value={…}>
  return (
    <SessionContext value={{ utilisateur, connecter: setUtilisateur, deconnecter: () => setUtilisateur(null) }}>
      {children}
    </SessionContext>
  )
}

// Ces composants sont profondément imbriqués : aucun props drilling !
function BarreDuHaut() {
  const { utilisateur, deconnecter } = useSession()
  return (
    <header style={{ display: 'flex', justifyContent: 'space-between', padding: 8, borderBottom: '1px solid #ccc' }}>
      <strong>MonApp</strong>
      {utilisateur && (
        <span>
          {utilisateur.avatar} {utilisateur.nom} <button onClick={deconnecter}>Déconnexion</button>
        </span>
      )}
    </header>
  )
}

function Contenu() {
  // use() peut aussi lire un contexte (et, contrairement à useContext, dans un if).
  const session = use(SessionContext)!
  if (!session.utilisateur) {
    return (
      <p>
        Tu n'es pas connecté·e.{' '}
        <button onClick={() => session.connecter({ nom: 'Ada', avatar: '🧮' })}>Se connecter en tant qu'Ada</button>
      </p>
    )
  }
  return <p>Bienvenue {session.utilisateur.nom}, ravie de te revoir !</p>
}

export default function ContexteUtilisateur() {
  return (
    <SessionProvider>
      <BarreDuHaut />
      <main style={{ padding: 8 }}>
        <Contenu />
      </main>
    </SessionProvider>
  )
}

// 🧪 Défis
// 1. Ajoute un bouton pour se connecter en tant que "Linus 🐧".
// 2. Déplace <Contenu /> en dehors de <SessionProvider> : quelle erreur apparaît ?
