import { db } from './db.ts'
import { demanderSynchro } from './sync/declencheurs.ts'
import { SYNCHRO_ACTIVE } from './sync/moteur.ts'
import type { Article, Rayon } from './types.ts'

// Toutes les écritures passent par ici : on modifie la base locale ET on
// ajoute l'article à l'outbox, dans la même transaction (module A-10).

async function enregistrer(articles: Article[]) {
  await db.transaction('rw', db.articles, db.outbox, async () => {
    await db.articles.bulkPut(articles)
    // Sans serveur (GitHub Pages), inutile de remplir l'outbox.
    if (SYNCHRO_ACTIVE) await db.outbox.bulkAdd(articles.map((article) => ({ articleId: article.id, article })))
  })
  demanderSynchro()
}

async function modifier(id: string, changements: Partial<Omit<Article, 'id'>>) {
  const article = await db.articles.get(id)
  if (!article) return
  await enregistrer([{ ...article, ...changements, modifieLe: Date.now() }])
}

export async function ajouterArticle(nom: string, rayon: Rayon, quantite = 1) {
  const article: Article = {
    id: crypto.randomUUID(),
    nom: nom.trim(),
    quantite,
    rayon,
    pris: 0,
    supprime: 0,
    modifieLe: Date.now(),
  }
  await enregistrer([article])
  return article
}

export const basculerPris = (article: Article) => modifier(article.id, { pris: article.pris ? 0 : 1 })

export const changerQuantite = (article: Article, delta: number) =>
  modifier(article.id, { quantite: Math.max(1, article.quantite + delta) })

/** Suppression = pierre tombale. Annulable avec restaurer(). */
export const supprimerArticle = (article: Article) => modifier(article.id, { supprime: 1 })

export const restaurer = (articles: Article[]) =>
  enregistrer(articles.map((a) => ({ ...a, supprime: 0, modifieLe: Date.now() })))

/** Retire tous les articles déjà pris. Renvoie ces articles pour pouvoir annuler. */
export async function retirerArticlesPris() {
  const pris = await db.articles.where('pris').equals(1).filter((a) => !a.supprime).toArray()
  await enregistrer(pris.map((a) => ({ ...a, supprime: 1, modifieLe: Date.now() })))
  return pris
}

/** Devine le rayon à partir du nom (petit bonus UX). */
const MOTS_CLES: Record<Exclude<Rayon, 'autre'>, string[]> = {
  'fruits-legumes': ['pomme', 'banane', 'carotte', 'salade', 'tomate', 'poire', 'citron', 'fraise', 'oignon', 'avocat', 'courgette', 'orange', 'kiwi', 'raisin', 'poireau', 'patate', 'pomme de terre'],
  frais: ['lait', 'yaourt', 'beurre', 'fromage', 'comté', 'oeuf', 'œuf', 'crème', 'jambon', 'poulet', 'viande', 'poisson', 'saumon'],
  boulangerie: ['pain', 'baguette', 'croissant', 'brioche', 'viennoiserie'],
  epicerie: ['pâtes', 'pates', 'riz', 'farine', 'sucre', 'sel', 'huile', 'chocolat', 'café', 'thé', 'céréales', 'conserve', 'sauce', 'confiture', 'miel'],
  boissons: ['eau', 'jus', 'soda', 'bière', 'vin', 'sirop'],
  maison: ['savon', 'lessive', 'éponge', 'papier', 'shampoing', 'dentifrice', 'sac'],
}

export function devinerRayon(nom: string): Rayon {
  const texte = nom.toLowerCase()
  const trouve = Object.entries(MOTS_CLES).find(([, mots]) => mots.some((m) => texte.includes(m)))
  return (trouve?.[0] as Rayon | undefined) ?? 'autre'
}
