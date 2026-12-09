import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router'
import { Layout } from './composants/Layout.tsx'
import { PageListe } from './pages/PageListe.tsx'
import { PageReglages } from './pages/PageReglages.tsx'
import './styles.css'

const routeur = createBrowserRouter([
  {
    path: '/',
    Component: Layout,
    children: [
      { index: true, Component: PageListe },
      { path: 'reglages', Component: PageReglages },
    ],
  },
], {
  // Permet de publier l'application dans un sous-dossier (GitHub Pages).
  basename: import.meta.env.BASE_URL.replace(/\/$/, '') || '/',
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={routeur} />
  </StrictMode>,
)
