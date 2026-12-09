import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import type { IncomingMessage, ServerResponse } from 'node:http'
import type { Article, ReponseSync, RequeteSync } from '../src/types.ts'

// Un serveur de synchronisation minimaliste, sans dépendance.
// Chaque article reçoit un numéro de version croissant à chaque modification :
// un client demande "tout ce qui a changé depuis la version N".

interface Etat {
  version: number
  articles: Record<string, Article & { version: number }>
}

/**
 * Crée un serveur de synchronisation. Avec `fichier`, l'état est lu et
 * sauvegardé sur disque ; avec null, il reste en mémoire (pratique pour les tests).
 */
export function creerServeurSynchro(fichier: URL | null) {
  const etat: Etat =
    fichier && existsSync(fichier) ? JSON.parse(readFileSync(fichier, 'utf8')) : { version: 0, articles: {} }

  /** Applique des changements en last-write-wins et renvoie ce qui a changé depuis `depuis`. */
  function synchroniser({ changements, depuis }: RequeteSync): ReponseSync {
    for (const article of changements) {
      const existant = etat.articles[article.id]
      // Last-write-wins : on garde la modification la plus récente.
      if (!existant || article.modifieLe >= existant.modifieLe) {
        etat.articles[article.id] = { ...article, version: ++etat.version }
      }
    }
    if (fichier && changements.length > 0) writeFileSync(fichier, JSON.stringify(etat, null, 2))

    const modifies = Object.values(etat.articles)
      .filter((a) => a.version > depuis)
      .map(({ version: _version, ...article }) => article)

    return { changements: modifies, curseur: etat.version }
  }

  return { etat, synchroniser }
}

const serveur = creerServeurSynchro(new URL('./data.json', import.meta.url))

function lireCorps(req: IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    let corps = ''
    req.on('data', (morceau) => (corps += morceau))
    req.on('end', () => resolve(corps))
    req.on('error', reject)
  })
}

function repondre(res: ServerResponse, statut: number, donnees: unknown) {
  res.writeHead(statut, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' })
  res.end(JSON.stringify(donnees))
}

/**
 * Middleware compatible avec Vite (dev et preview) et avec node:http.
 * Renvoie true si la requête a été traitée.
 */
export async function gererApi(req: IncomingMessage, res: ServerResponse): Promise<boolean> {
  const url = new URL(req.url ?? '/', 'http://localhost')
  if (!url.pathname.startsWith('/api/')) return false

  // Une petite latence artificielle pour rendre la synchro visible pendant le cours.
  await new Promise((r) => setTimeout(r, 400))

  if (url.pathname === '/api/sync' && req.method === 'POST') {
    try {
      const requete = JSON.parse(await lireCorps(req)) as RequeteSync
      repondre(res, 200, serveur.synchroniser(requete))
    } catch {
      repondre(res, 400, { erreur: 'Requête invalide' })
    }
    return true
  }

  if (url.pathname === '/api/articles' && req.method === 'GET') {
    repondre(res, 200, serveur.etat)
    return true
  }

  repondre(res, 404, { erreur: 'Route inconnue' })
  return true
}
