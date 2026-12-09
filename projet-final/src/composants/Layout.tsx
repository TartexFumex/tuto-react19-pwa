import { useEffect } from 'react'
import { NavLink, Outlet } from 'react-router'
import { Toaster } from 'sonner'
import clsx from 'clsx'
import { demarrerSynchroAuto } from '../sync/declencheurs.ts'
import { BanniereReseau } from './BanniereReseau.tsx'
import { InviteMiseAJour } from './InviteMiseAJour.tsx'
import { PastilleSynchro } from './PastilleSynchro.tsx'

const ONGLETS = [
  { to: '/', label: 'Liste', icone: '🛒' },
  { to: '/reglages', label: 'Réglages', icone: '⚙️' },
]

export function Layout() {
  // Démarre la synchro automatique (online, visibilité, intervalle).
  useEffect(() => demarrerSynchroAuto(), [])

  return (
    <div className="mx-auto flex min-h-dvh max-w-xl flex-col">
      <header className="sticky top-0 z-10 flex items-center justify-between gap-3 bg-fond/80 px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-3 backdrop-blur-md">
        <h1 className="text-2xl font-extrabold tracking-tight">
          Courses<span className="text-accent">.</span>
        </h1>
        <PastilleSynchro />
      </header>

      <BanniereReseau />

      <main className="flex-1 px-4 pb-28">
        <Outlet />
      </main>

      {/* Navigation en bas : à portée de pouce (module B-06) */}
      <nav
        aria-label="Navigation principale"
        className="fixed inset-x-0 bottom-0 z-10 border-t border-bord bg-surface/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-md"
      >
        <ul className="mx-auto flex max-w-xl">
          {ONGLETS.map((o) => (
            <li key={o.to} className="flex-1">
              <NavLink
                to={o.to}
                end
                viewTransition
                className={({ isActive }) =>
                  clsx(
                    'flex h-16 flex-col items-center justify-center gap-0.5 text-xs font-semibold transition',
                    isActive ? 'text-accent' : 'text-texte-doux',
                  )
                }
              >
                <span className="text-xl" aria-hidden>
                  {o.icone}
                </span>
                {o.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <InviteMiseAJour />
      <Toaster
        position="top-center"
        richColors
        closeButton
        offset={{ top: 72 }}
        mobileOffset={{ top: 72, left: 16, right: 16 }}
        toastOptions={{ closeButtonAriaLabel: "Fermer la notification" }}
      />
    </div>
  )
}
