import { useState } from 'react'
import Dexie, { type Table } from 'dexie'
import { afterEach, beforeEach, describe, expect, it, LanceurDeTests, vi } from '../../mini-vitest.tsx'

interface Article {
  id: string
  nom: string
}
interface EntreeOutbox {
  seq?: number
  articleId: string
}

class BaseCourses extends Dexie {
  articles!: Table<Article, string>
  outbox!: Table<EntreeOutbox, number>
  constructor(nom: string) {
    super(nom)
    this.version(1).stores({ articles: 'id', outbox: '++seq, articleId' })
  }
}

// Écrire l'article ET l'entrée d'outbox dans la MÊME transaction : tout ou rien.
async function importer(db: BaseCourses, articles: Article[]) {
  await db.transaction('rw', db.articles, db.outbox, async () => {
    for (const a of articles) {
      await db.articles.add(a)
      await db.outbox.add({ articleId: a.id })
    }
  })
}

type Envoyer = (lot: EntreeOutbox[]) => Promise<void>

export default function TesterLOutbox() {
  const [bug, setBug] = useState(false)

  // Envoie l'outbox puis la vide… seulement si l'envoi a réussi.
  async function synchroniser(db: BaseCourses, envoyer: Envoyer) {
    const lot = await db.outbox.toArray()
    if (lot.length === 0) return 0
    if (bug) await db.outbox.clear() // 🐛 on vide AVANT de savoir si l'envoi a marché
    await envoyer(lot)
    await db.outbox.bulkDelete(lot.map((e) => e.seq!))
    return lot.length
  }

  function tests() {
    describe('outbox (vraie IndexedDB de ton navigateur)', () => {
      let db: BaseCourses

      // Une base neuve, au nom unique, pour chaque test… supprimée ensuite.
      beforeEach(() => {
        db = new BaseCourses(`test-outbox-${crypto.randomUUID()}`)
      })
      afterEach(() => db.delete())

      it('chaque article ajouté crée une entrée dans l’outbox', async () => {
        await importer(db, [
          { id: 'a', nom: 'Pommes' },
          { id: 'b', nom: 'Lait' },
        ])
        expect(await db.articles.count()).toBe(2)
        expect((await db.outbox.toArray()).map((e) => e.articleId)).toEqual(['a', 'b'])
      })

      it('est atomique : une erreur annule tout (même les articles déjà écrits)', async () => {
        const doublon = [
          { id: 'a', nom: 'Pommes' },
          { id: 'a', nom: 'Pommes encore' }, // même clé => ConstraintError
        ]
        await expect(importer(db, doublon)).rejects.toThrow()
        expect(await db.articles.count()).toBe(0)
        expect(await db.outbox.count()).toBe(0)
      })

      it('vide l’outbox après un envoi réussi', async () => {
        await importer(db, [{ id: 'a', nom: 'Pommes' }])
        const envoyer = vi.fn().mockResolvedValue(undefined)
        expect(await synchroniser(db, envoyer)).toBe(1)
        expect(envoyer).toHaveBeenCalledTimes(1)
        expect(await db.outbox.count()).toBe(0)
      })

      it('GARDE l’outbox si l’envoi échoue (pour réessayer plus tard)', async () => {
        await importer(db, [{ id: 'a', nom: 'Pommes' }])
        const envoyer = vi.fn().mockRejectedValue(new TypeError('Failed to fetch'))
        await expect(synchroniser(db, envoyer)).rejects.toThrow('Failed to fetch')
        expect(await db.outbox.count()).toBe(1)
      })
    })
  }

  return (
    <div>
      <label className="flex items-center gap-2">
        <input type="checkbox" checked={bug} onChange={(e) => setBug(e.target.checked)} />
        🐛 Vider l'outbox <em>avant</em> l'envoi (bug classique)
      </label>
      <p className="text-sm opacity-80">
        Ces tests utilisent la vraie IndexedDB de ton navigateur (onglet Application des DevTools pendant l'exécution). Dans Vitest, la
        même chose tourne sur <code>fake-indexeddb</code>.
      </p>
      <LanceurDeTests titre="outbox.test.ts" tests={tests} />
    </div>
  )
}

// 🧪 Défis
// 1. Active le bug : un seul test passe au rouge. Raconte ce que vivrait l'utilisateur dans le métro.
// 2. Sors db.outbox.add de la transaction (deux transactions séparées) : le test d'atomicité le voit-il ?
// 3. Ajoute un test : une deuxième synchro sans rien de nouveau ne doit pas appeler envoyer.
