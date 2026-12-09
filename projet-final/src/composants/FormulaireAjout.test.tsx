// @vitest-environment jsdom
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { db } from '../db.ts'
import { FormulaireAjout } from './FormulaireAjout.tsx'

// On teste comme un utilisateur : on tape, on clique, on regarde le résultat.
vi.mock('../sync/declencheurs.ts', () => ({ demanderSynchro: () => {} }))

beforeEach(() => db.articles.clear())

describe('FormulaireAjout', () => {
  it('ajoute un article dans la base locale', async () => {
    const utilisateur = userEvent.setup()
    render(<FormulaireAjout />)

    await utilisateur.type(screen.getByRole('textbox', { name: "Nom de l'article" }), 'Pommes')
    await utilisateur.click(screen.getByRole('button', { name: 'Ajouter' }))

    await waitFor(async () => expect(await db.articles.count()).toBe(1))
    const [article] = await db.articles.toArray()
    expect(article).toMatchObject({ nom: 'Pommes', rayon: 'fruits-legumes', quantite: 1 })
    // le champ est vidé après l'ajout
    expect(screen.getByRole('textbox', { name: "Nom de l'article" })).toHaveValue('')
  })

  it('devine le rayon à partir du nom', async () => {
    const utilisateur = userEvent.setup()
    render(<FormulaireAjout />)
    await utilisateur.type(screen.getByRole('textbox', { name: "Nom de l'article" }), 'Baguette')
    expect(screen.getByRole('radio', { name: /Boulangerie/ })).toBeChecked()
  })

  it('affiche une erreur accessible pour un nom trop court', async () => {
    const utilisateur = userEvent.setup()
    render(<FormulaireAjout />)
    await utilisateur.type(screen.getByRole('textbox', { name: "Nom de l'article" }), 'a')
    await utilisateur.click(screen.getByRole('button', { name: 'Ajouter' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('au moins 2 lettres')
    expect(screen.getByRole('textbox', { name: "Nom de l'article" })).toHaveAttribute('aria-invalid', 'true')
    expect(await db.articles.count()).toBe(0)
  })
})
