// @vitest-environment jsdom
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Toaster } from 'sonner'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ajouterArticle } from '../actions.ts'
import { db } from '../db.ts'
import { PageListe } from './PageListe.tsx'

vi.mock('../sync/declencheurs.ts', () => ({ demanderSynchro: () => {} }))

beforeEach(async () => {
  await Promise.all([db.articles.clear(), db.outbox.clear()])
})

function afficher() {
  return render(
    <>
      <PageListe />
      <Toaster />
    </>,
  )
}

describe('PageListe', () => {
  it('affiche l’état vide quand il n’y a aucun article', async () => {
    afficher()
    expect(await screen.findByRole('heading', { name: 'Ta liste est vide' })).toBeInTheDocument()
  })

  it('range les articles par rayon et les coche', async () => {
    await ajouterArticle('Pommes', 'fruits-legumes')
    await ajouterArticle('Lait', 'frais')
    const utilisateur = userEvent.setup()
    afficher()

    expect(await screen.findByRole('heading', { name: /Fruits et légumes/ })).toBeInTheDocument()
    const pommes = screen.getByRole('checkbox', { name: 'Pommes' })
    await utilisateur.click(pommes)

    expect(await screen.findByRole('heading', { name: /Dans le panier \(1\)/ })).toBeInTheDocument()
    expect(screen.getByRole('checkbox', { name: 'Pommes, dans le panier' })).toHaveAttribute('aria-checked', 'true')
  })

  it('supprime un article puis l’annule depuis le toast', async () => {
    await ajouterArticle('Chocolat', 'epicerie')
    const utilisateur = userEvent.setup()
    afficher()

    await utilisateur.click(await screen.findByRole('button', { name: 'Supprimer Chocolat' }))
    await waitFor(() => expect(screen.queryByRole('checkbox', { name: 'Chocolat' })).not.toBeInTheDocument())
    // la suppression est une pierre tombale : l'article est toujours en base
    expect((await db.articles.toArray())[0]).toMatchObject({ supprime: 1 })

    await utilisateur.click(await screen.findByRole('button', { name: 'Annuler' }))
    expect(await screen.findByRole('checkbox', { name: 'Chocolat' })).toBeInTheDocument()
  })
})
