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

interface Recipe {
  id: string
  title: string
  emoji: string
  minutes: number
}

const RECIPES: Recipe[] = [
  { id: 'pancakes', title: 'Pancakes', emoji: '🥞', minutes: 20 },
  { id: 'pizza', title: 'Homemade pizza', emoji: '🍕', minutes: 45 },
  { id: 'salad', title: 'Niçoise salad', emoji: '🥗', minutes: 15 },
]

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

// --- Loaders: load the data BEFORE showing the page ---
async function listLoader() {
  await wait(400)
  return RECIPES
}

async function recipeLoader({ params }: { params: { id?: string } }) {
  await wait(600)
  const recipe = RECIPES.find((r) => r.id === params.id)
  if (!recipe) throw data('Recipe not found', { status: 404 })
  return recipe
}

// --- Page components ---
function Layout() {
  const navigation = useNavigation()
  const style = ({ isActive }: { isActive: boolean }) => ({ fontWeight: isActive ? 'bold' : 'normal' })
  return (
    <div>
      <nav style={{ display: 'flex', gap: 12, borderBottom: '1px solid #ccc', paddingBottom: 8 }}>
        <NavLink to="/" end style={style}>
          🏠 Home
        </NavLink>
        <NavLink to="/recipes" style={style}>
          📖 Recipes
        </NavLink>
        <Link to="/recipes/sushi">🍣 Broken link</Link>
        {navigation.state === 'loading' && <span>⏳</span>}
      </nav>
      <div style={{ paddingTop: 8, opacity: navigation.state === 'loading' ? 0.5 : 1 }}>
        <Outlet />
      </div>
    </div>
  )
}

function Home() {
  return <p>Welcome! Choose "Recipes" in the menu.</p>
}

function RecipeList() {
  const recipes = useLoaderData<typeof listLoader>()
  return (
    <ul>
      {recipes.map((r) => (
        <li key={r.id}>
          <Link to={`/recipes/${r.id}`}>
            {r.emoji} {r.title}
          </Link>
        </li>
      ))}
    </ul>
  )
}

function RecipeDetail() {
  const recipe = useLoaderData<typeof recipeLoader>()
  return (
    <article>
      <h3>
        {recipe.emoji} {recipe.title}
      </h3>
      <p>Ready in {recipe.minutes} minutes.</p>
      <Link to="/recipes">← All recipes</Link>
    </article>
  )
}

function RecipeError() {
  const error = useRouteError()
  return (
    <p style={{ color: 'crimson' }}>
      😢 {isRouteErrorResponse(error) ? `${error.status}: ${error.data}` : 'Unknown error'}{' '}
      <Link to="/recipes">Back</Link>
    </p>
  )
}

export default function MiniRouter() {
  // createMemoryRouter keeps the URL in memory (ideal for tests and demos).
  // In a real application: createBrowserRouter.
  const [router] = useState(() =>
    createMemoryRouter([
      {
        path: '/',
        Component: Layout,
        children: [
          { index: true, Component: Home },
          { path: 'recipes', loader: listLoader, Component: RecipeList },
          { path: 'recipes/:id', loader: recipeLoader, Component: RecipeDetail, ErrorBoundary: RecipeError },
        ],
      },
    ]),
  )
  return <RouterProvider router={router} />
}

// 🧪 Challenges
// 1. Add a recipe to the RECIPES array.
// 2. Add an "about" route with a link in the menu.
// 3. Add a search field in RecipeList that uses useSearchParams.
