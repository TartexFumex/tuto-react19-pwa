import { beforeEach, describe, expect, it, vi } from 'vitest'
import { creerServeurSynchro } from '../../server/api.ts'
import { ajouterArticle, basculerPris, supprimerArticle } from '../actions.ts'
import { db } from '../db.ts'
import { synchroniser } from './moteur.ts'

// Tests d'intégration : vrai Dexie (sur fake-indexeddb), vrai moteur de synchro,
// vrai serveur (en mémoire). Seul fetch est remplacé pour appeler le serveur directement.
let serveur: ReturnType<typeof creerServeurSynchro>

vi.mock('./declencheurs.ts', () => ({ demanderSynchro: () => {} }))

beforeEach(async () => {
  await Promise.all([db.articles.clear(), db.outbox.clear(), db.meta.clear()])
  serveur = creerServeurSynchro(null)
  vi.stubGlobal('fetch', async (_url: string, init: RequestInit) =>
    Response.json(serveur.synchroniser(JSON.parse(init.body as string))),
  )
})

describe('écritures locales', () => {
  it('ajoute l’article ET une entrée dans l’outbox', async () => {
    const article = await ajouterArticle('Pommes', 'fruits-legumes')
    expect(await db.articles.get(article.id)).toMatchObject({ nom: 'Pommes', pris: 0 })
    expect(await db.outbox.count()).toBe(1)
  })

  it('supprime avec une pierre tombale plutôt qu’une vraie suppression', async () => {
    const article = await ajouterArticle('Pain', 'boulangerie')
    await supprimerArticle(article)
    expect(await db.articles.get(article.id)).toMatchObject({ supprime: 1 })
  })
})

describe('synchroniser', () => {
  it('envoie l’outbox au serveur puis la vide', async () => {
    await ajouterArticle('Pommes', 'fruits-legumes')
    await ajouterArticle('Lait', 'frais')
    const resultat = await synchroniser()
    expect(resultat).toMatchObject({ envoyes: 2 })
    expect(await db.outbox.count()).toBe(0)
    expect(Object.keys(serveur.etat.articles)).toHaveLength(2)
  })

  it('récupère les changements faits sur un autre appareil', async () => {
    const article = await ajouterArticle('Café', 'epicerie')
    await synchroniser()
    // Un autre appareil coche l'article directement sur le serveur
    serveur.synchroniser({ changements: [{ ...article, pris: 1, modifieLe: article.modifieLe + 1000 }], depuis: 0 })
    await synchroniser()
    expect(await db.articles.get(article.id)).toMatchObject({ pris: 1 })
  })

  it('garde une modification locale plus récente qu’une modification distante (LWW)', async () => {
    const article = await ajouterArticle('Thé', 'epicerie')
    await synchroniser()
    // Modification distante ancienne…
    serveur.synchroniser({ changements: [{ ...article, nom: 'Thé vert', modifieLe: article.modifieLe + 1 }], depuis: 0 })
    // …et modification locale plus récente, faite hors ligne
    await new Promise((r) => setTimeout(r, 5))
    await basculerPris({ ...article })
    await synchroniser()
    const final = await db.articles.get(article.id)
    expect(final).toMatchObject({ pris: 1 })
    expect(serveur.etat.articles[article.id]).toMatchObject({ pris: 1 })
  })

  it('enregistre l’erreur et conserve l’outbox si le serveur est injoignable', async () => {
    await ajouterArticle('Riz', 'epicerie')
    vi.stubGlobal('fetch', async () => {
      throw new TypeError('Failed to fetch')
    })
    await expect(synchroniser()).rejects.toThrow()
    expect(await db.outbox.count()).toBe(1)
    expect((await db.meta.get('etat-synchro'))?.valeur).toBe('erreur')
  })
})
