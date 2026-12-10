import { useState } from 'react'
import { useSynchroLangDocument, useTextes } from './i18n.ts'
import { useRoute } from './routeur.ts'
import { trouverModule } from './contenu.ts'
import { Accueil } from './ui/Accueil.tsx'
import { Navigation } from './ui/Navigation.tsx'
import { PageModule } from './ui/PageModule.tsx'

export default function App() {
  const route = useRoute()
  const [menuOuvert, setMenuOuvert] = useState(false)
  const t = useTextes()
  useSynchroLangDocument()
  const module = route.page === 'module' ? trouverModule(route.id) : undefined

  return (
    <div className="pg-layout" data-menu={menuOuvert ? 'ouvert' : 'ferme'}>
      <button
        className="pg-burger"
        aria-label={menuOuvert ? t.nav.fermer : t.nav.ouvrir}
        aria-expanded={menuOuvert}
        onClick={() => setMenuOuvert((o) => !o)}
      >
        {menuOuvert ? '✕' : '☰'}
      </button>
      <Navigation moduleCourant={module?.id} onNaviguer={() => setMenuOuvert(false)} />
      <main className="pg-main">
        {route.page === 'module' && module ? (
          <PageModule key={module.id} module={module} onglet={route.onglet} exemple={route.exemple} />
        ) : (
          <Accueil />
        )}
      </main>
    </div>
  )
}
