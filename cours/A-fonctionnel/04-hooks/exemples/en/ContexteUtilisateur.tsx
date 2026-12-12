import { createContext, use, useContext, useState } from 'react'

interface User {
  name: string
  avatar: string
}

interface SessionValue {
  user: User | null
  signIn: (u: User) => void
  signOut: () => void
}

// The default value is used when no provider is present above.
const SessionContext = createContext<SessionValue | null>(null)

// A small hook to consume the context with a clear error.
function useSession() {
  const session = useContext(SessionContext)
  if (!session) throw new Error('useSession must be used inside <SessionProvider>')
  return session
}

function SessionProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  // React 19: <SessionContext value={…}> replaces <SessionContext.Provider value={…}>
  return (
    <SessionContext value={{ user, signIn: setUser, signOut: () => setUser(null) }}>
      {children}
    </SessionContext>
  )
}

// These components are deeply nested: no prop drilling!
function TopBar() {
  const { user, signOut } = useSession()
  return (
    <header style={{ display: 'flex', justifyContent: 'space-between', padding: 8, borderBottom: '1px solid #ccc' }}>
      <strong>MyApp</strong>
      {user && (
        <span>
          {user.avatar} {user.name} <button onClick={signOut}>Sign out</button>
        </span>
      )}
    </header>
  )
}

function Content() {
  // use() can also read a context (and, unlike useContext, inside an if).
  const session = use(SessionContext)!
  if (!session.user) {
    return (
      <p>
        You are not signed in.{' '}
        <button onClick={() => session.signIn({ name: 'Ada', avatar: '🧮' })}>Sign in as Ada</button>
      </p>
    )
  }
  return <p>Welcome {session.user.name}, nice to see you again!</p>
}

export default function UserContext() {
  return (
    <SessionProvider>
      <TopBar />
      <main style={{ padding: 8 }}>
        <Content />
      </main>
    </SessionProvider>
  )
}

// 🧪 Challenges
// 1. Add a button to sign in as "Linus 🐧".
// 2. Move <Content /> outside of <SessionProvider>: which error appears?
