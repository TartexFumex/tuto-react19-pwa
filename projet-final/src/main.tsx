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
])

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={routeur} />
  </StrictMode>,
)
