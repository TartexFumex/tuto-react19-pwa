import { useState } from 'react'
import {
  createMemoryRouter,
  Link,
  NavLink,
  Outlet,
  RouterProvider,
  isRouteErrorResponse,
  useLoaderData,
  useNavigation,
  useRouteError,
  data,
} from 'react-router'

interface Recette {
  id: string
  titre: string
  emoji: string
  minutes: number
}

const RECETTES: Recette[] = [
  { id: 'crepes', titre: 'Crêpes', emoji: '🥞', minutes: 20 },
  { id: 'pizza', titre: 'Pizza maison', emoji: '🍕', minutes: 45 },
  { id: 'salade', titre: 'Salade niçoise', emoji: '🥗', minutes: 15 },
]

const attendre = (ms: number) => new Promise((r) => setTimeout(r, ms))

// --- Loaders : chargent les données AVANT d'afficher la page ---
async function listeLoader() {
  await attendre(400)
  return RECETTES
}

async function recetteLoader({ params }: { params: { id?: string } }) {
  await attendre(600)
  const recette = RECETTES.find((r) => r.id === params.id)
  if (!recette) throw data('Recette introuvable', { status: 404 })
  return recette
}

// --- Composants de page ---
function Layout() {
  const navigation = useNavigation()
  const style = ({ isActive }: { isActive: boolean }) => ({ fontWeight: isActive ? 'bold' : 'normal' })
  return (
    <div>
      <nav style={{ display: 'flex', gap: 12, borderBottom: '1px solid #ccc', paddingBottom: 8 }}>
        <NavLink to="/" end style={style}>
          🏠 Accueil
        </NavLink>
        <NavLink to="/recettes" style={style}>
          📖 Recettes
        </NavLink>
        <Link to="/recettes/sushi">🍣 Lien cassé</Link>
        {navigation.state === 'loading' && <span>⏳</span>}
      </nav>
      <div style={{ paddingTop: 8, opacity: navigation.state === 'loading' ? 0.5 : 1 }}>
        <Outlet />
      </div>
    </div>
  )
}

function Accueil() {
  return <p>Bienvenue ! Choisis « Recettes » dans le menu.</p>
}

function ListeRecettes() {
  const recettes = useLoaderData<typeof listeLoader>()
  return (
    <ul>
      {recettes.map((r) => (
        <li key={r.id}>
          <Link to={`/recettes/${r.id}`}>
            {r.emoji} {r.titre}
          </Link>
        </li>
      ))}
    </ul>
  )
}

function DetailRecette() {
  const recette = useLoaderData<typeof recetteLoader>()
  return (
    <article>
      <h3>
        {recette.emoji} {recette.titre}
      </h3>
      <p>Prête en {recette.minutes} minutes.</p>
      <Link to="/recettes">← Toutes les recettes</Link>
    </article>
  )
}

function ErreurRecette() {
  const erreur = useRouteError()
  return (
    <p style={{ color: 'crimson' }}>
      😢 {isRouteErrorResponse(erreur) ? `${erreur.status} : ${erreur.data}` : 'Erreur inconnue'}{' '}
      <Link to="/recettes">Retour</Link>
    </p>
  )
}

export default function MiniRouteur() {
  // createMemoryRouter garde l'URL en mémoire (idéal pour les tests et les démos).
  // Dans une vraie application : createBrowserRouter.
  const [routeur] = useState(() =>
    createMemoryRouter([
      {
        path: '/',
        Component: Layout,
        children: [
          { index: true, Component: Accueil },
          { path: 'recettes', loader: listeLoader, Component: ListeRecettes },
          { path: 'recettes/:id', loader: recetteLoader, Component: DetailRecette, ErrorBoundary: ErreurRecette },
        ],
      },
    ]),
  )
  return <RouterProvider router={routeur} />
}

// 🧪 Défis
// 1. Ajoute une recette au tableau RECETTES.
// 2. Ajoute une route "a-propos" avec un lien dans le menu.
// 3. Ajoute un champ de recherche dans ListeRecettes qui utilise useSearchParams.
