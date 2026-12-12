import { act, fireEvent, render, screen } from '@testing-library/react'
import { Component, Suspense, type ReactNode } from 'react'
import { describe, expect, it } from 'vitest'
import { modules, type Exemple } from '../src/contenu.ts'

// Chaque exemple du cours doit s'afficher sans erreur.
class Filet extends Component<{ children: ReactNode; onErreur: (e: Error) => void }, { erreur: boolean }> {
  state = { erreur: false }
  static getDerivedStateFromError() {
    return { erreur: true }
  }
  componentDidCatch(erreur: Error) {
    this.props.onErreur(erreur)
  }
  render() {
    return this.state.erreur ? null : this.props.children
  }
}

// Chaque exemple, dans chacune de ses langues.
const versionsDe = (e: Exemple) =>
  Object.entries(e.versions).flatMap(([langue, v]) => (v ? [[`${e.id} (${langue})`, v] as const] : []))
const exemples = modules.flatMap((m) => m.exemples).flatMap(versionsDe)

describe.each(exemples)('exemple %s', (_id, exemple) => {
  it('s’affiche sans erreur', async () => {
    const { default: Exemple } = await exemple.charger()
    let erreur: Error | null = null
    const { container, unmount } = await act(async () =>
      render(
        <Filet onErreur={(e) => (erreur = e)}>
          <Suspense fallback={<p>chargement</p>}>
            <Exemple />
          </Suspense>
        </Filet>,
      ),
    )
    await act(() => new Promise((r) => setTimeout(r, 30)))
    expect(erreur).toBeNull()
    expect(container.firstElementChild).not.toBeNull()
    unmount()
  })
})

// Partie C : les tests embarqués dans chaque exemple doivent tous passer.
const exemplesAvecTests = modules
  .filter((m) => m.partie === 'C-tests')
  .flatMap((m) => m.exemples)
  .flatMap(versionsDe)

describe.each(exemplesAvecTests)('tests embarqués de %s', (_id, exemple) => {
  it('sont tous verts', { timeout: 20_000 }, async () => {
    const { default: Exemple } = await exemple.charger()
    const { unmount } = render(<Exemple />)
    const boutons = screen.queryAllByRole('button', { name: /Lancer les tests|Run the tests/ })
    if (boutons.length === 0) return unmount() // exemple interactif sans tests embarqués
    for (const bouton of boutons) {
      fireEvent.click(bouton)
    }
    const bilans = await screen.findAllByText(/(réussis?|passed), \d+ (échoués?|failed)/, {}, { timeout: 15_000 })
    expect(bilans).toHaveLength(boutons.length)
    for (const bilan of bilans) {
      // en cas d'échec, on affiche les messages des tests rouges
      const details = [...(bilan.closest('section')?.querySelectorAll('li') ?? [])].filter((li) => li.querySelector('pre'))
      expect(bilan.textContent, [...details].map((p) => p.textContent).join('\n')).toMatch(/, 0 (échoué|failed)/)
    }
    unmount()
  })
})
