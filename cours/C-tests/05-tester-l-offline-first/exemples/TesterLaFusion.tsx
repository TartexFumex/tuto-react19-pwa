import { useState } from 'react'
import { describe, expect, it, LanceurDeTests } from '../../mini-vitest.tsx'

interface Article {
  id: string
  nom: string
  pris: 0 | 1
  supprime: 0 | 1
  modifieLe: number
}

// La fonction du projet final (projet-final/src/sync/fusion.ts) :
// renvoie l'article à écrire, ou null pour garder la version locale.
function fusionner(local: Article | undefined, distant: Article, enAttente: boolean): Article | null {
  if (!local) return distant
  if (enAttente && local.modifieLe > distant.modifieLe) return null
  if (local.modifieLe === distant.modifieLe && JSON.stringify(local) === JSON.stringify(distant)) return null
  return distant
}

// Une version « naïve » : le serveur a toujours raison.
function fusionnerNaif(_local: Article | undefined, distant: Article): Article | null {
  return distant
}

const article = (modifs: Partial<Article>): Article => ({ id: 'a1', nom: 'Pommes', pris: 0, supprime: 0, modifieLe: 1000, ...modifs })

export default function TesterLaFusion() {
  const [naif, setNaif] = useState(false)
  const fusion = naif ? fusionnerNaif : fusionner

  function tests() {
    describe('fusionner (last-write-wins)', () => {
      it('prend l’article distant s’il n’existe pas en local', () => {
        const distant = article({})
        expect(fusion(undefined, distant, false)).toBe(distant)
      })

      it('prend la version distante si elle est plus récente', () => {
        const distant = article({ pris: 1, modifieLe: 2000 })
        expect(fusion(article({ modifieLe: 1000 }), distant, false)).toEqual(distant)
      })

      it('protège une modification locale plus récente pas encore envoyée', () => {
        const local = article({ nom: 'Pommes bio', modifieLe: 3000 })
        const distant = article({ modifieLe: 2000 })
        expect(fusion(local, distant, true)).toBeNull()
      })

      it('accepte une suppression distante plus récente (pierre tombale)', () => {
        const distant = article({ supprime: 1, modifieLe: 2000 })
        expect(fusion(article({}), distant, false)).toEqual(distant)
      })

      it('ne réécrit pas un article identique (évite de réveiller useLiveQuery)', () => {
        expect(fusion(article({}), article({}), false)).toBeNull()
      })
    })
  }

  return (
    <div>
      <p>
        Scénario : tu renommes « Pommes » en « Pommes bio » <strong>dans le métro</strong> (hors ligne). Pendant ce temps, le serveur
        renvoie une ancienne version. Ta modification doit survivre.
      </p>
      <label className="flex items-center gap-2">
        <input type="checkbox" checked={naif} onChange={(e) => setNaif(e.target.checked)} />
        Utiliser une fusion naïve (« le serveur a toujours raison »)
      </label>
      <LanceurDeTests titre="fusion.test.ts" tests={tests} />
    </div>
  )
}

// 🧪 Défis
// 1. Active la fusion naïve : quels tests passent encore ? Lequel représente une perte de données réelle ?
// 2. Que se passe-t-il si local et distant ont le même modifieLe mais des noms différents ? Écris le test, décide de la règle.
// 3. Ajoute un test : une modification locale plus ANCIENNE, même en attente, doit céder la place au distant.
