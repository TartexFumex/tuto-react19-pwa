# 09 · 🗄️ Stockage hors ligne : IndexedDB, idb et Dexie

> 🎯 **Objectifs** : choisir où stocker des données côté navigateur, comprendre **IndexedDB**, l'utiliser confortablement avec **idb**, puis avec **Dexie** et ses requêtes réactives `useLiveQuery`.

## Où stocker quoi ?

| Stockage | Capacité | API | Pour quoi |
|---|---|---|---|
| `localStorage` | ~5 Mo | synchrone, chaînes uniquement | petites préférences (thème, langue) |
| **Cache Storage** | grande | asynchrone, requêtes/réponses HTTP | fichiers de l'application, réponses réseau (module 08) |
| **IndexedDB** | grande (souvent des centaines de Mo, voire plus) | asynchrone, objets structurés, index | **les données de l'application** |

> ⚠️ `localStorage` est **synchrone** : il bloque le thread principal, et il n'est pas accessible depuis un service worker. Pour des données métier, on utilise IndexedDB.

## IndexedDB en bref

IndexedDB est une **base de données NoSQL** intégrée au navigateur :

- une **base** contient des **object stores** (l'équivalent de tables) ;
- chaque store contient des **objets JavaScript** identifiés par une **clé** ;
- des **index** permettent de rechercher et trier par d'autres propriétés ;
- toutes les opérations se font dans des **transactions** ;
- la structure évolue par **versions** : on incrémente le numéro et on décrit la migration.

L'API native date d'avant les promesses : elle fonctionne avec des évènements `onsuccess`/`onerror` et elle est très verbeuse. On utilise donc une petite bibliothèque par-dessus.

## idb : IndexedDB avec des promesses (≈ 1 ko)

```bash
npm install idb
```

```ts
import { openDB, type DBSchema } from 'idb'

interface Note { id?: number; texte: string; creeLe: number }

// Le schéma typé : TypeScript connaît chaque store, sa clé et ses index.
interface NotesDB extends DBSchema {
  notes: { key: number; value: Note; indexes: { 'par-date': number } }
}

const db = await openDB<NotesDB>('notes', 1, {
  upgrade(db) {                                   // appelé à la création ou au changement de version
    const store = db.createObjectStore('notes', { keyPath: 'id', autoIncrement: true })
    store.createIndex('par-date', 'creeLe')
  },
})

await db.add('notes', { texte: 'Acheter du pain', creeLe: Date.now() })
const toutes = await db.getAllFromIndex('notes', 'par-date')
await db.delete('notes', 3)
```

idb reste proche de l'API native : parfait pour comprendre, ou pour un besoin simple.

👉 Exemple : [NotesAvecIdb](exemples/NotesAvecIdb.tsx)

## Dexie : une vraie base de données confortable

```bash
npm install dexie dexie-react-hooks
```

Dexie ajoute un langage de requêtes, des migrations simples, et surtout des **requêtes réactives** : un composant qui lit la base se met à jour **tout seul** quand les données changent, même si la modification vient d'un autre onglet ou du service worker.

```ts
import Dexie, { type EntityTable } from 'dexie'

interface Article { id: string; nom: string; pris: 0 | 1; creeLe: number }

export const db = new Dexie('courses') as Dexie & {
  articles: EntityTable<Article, 'id'>
}

// "id" = clé primaire ; les autres champs listés sont des index.
db.version(1).stores({ articles: 'id, pris, creeLe' })
```

```tsx
import { useLiveQuery } from 'dexie-react-hooks'

function Liste() {
  const articles = useLiveQuery(() => db.articles.orderBy('creeLe').toArray(), [])
  if (!articles) return <p>Chargement…</p>      // undefined pendant le premier chargement
  return <ul>{articles.map((a) => <li key={a.id}>{a.nom}</li>)}</ul>
}

// N'importe où (gestionnaire d'évènement, Action, service worker…) :
await db.articles.add({ id: crypto.randomUUID(), nom: 'Pommes', pris: 0, creeLe: Date.now() })
await db.articles.update(id, { pris: 1 })
await db.articles.where('pris').equals(1).delete()
```

> 💡 **Booléens et index** : IndexedDB ne sait pas indexer `true`/`false`. On stocke `0`/`1` quand on veut filtrer dessus.

> 💡 **Identifiants** : en offline-first, on génère les identifiants **côté client** avec `crypto.randomUUID()`. Un objet créé hors ligne a ainsi déjà son identifiant définitif, et le serveur ne risque pas d'en attribuer un autre.

### Les migrations

Pour ajouter un index ou transformer des données, on déclare une nouvelle version **sans supprimer les anciennes** :

```ts
db.version(1).stores({ articles: 'id, pris, creeLe' })
db.version(2)
  .stores({ articles: 'id, pris, creeLe, rayon' })          // nouvel index
  .upgrade((tx) => tx.table('articles').toCollection().modify((a) => { a.rayon ??= 'divers' }))
```

👉 Exemple : [NotesAvecDexie](exemples/NotesAvecDexie.tsx) (ouvre-le dans **deux onglets** du navigateur !)

## Ne pas perdre les données : le stockage persistant

Par défaut, le stockage est « au mieux » : si l'appareil manque de place, le navigateur peut l'effacer. On peut demander qu'il soit **persistant** :

```ts
const accorde = await navigator.storage.persist()
const { usage, quota } = await navigator.storage.estimate()
```

Chrome l'accorde automatiquement aux sites installés ou souvent visités ; Firefox demande à l'utilisateur.

> ⚠️ Sur Safari (iOS), les données d'un site **non installé** et non visité pendant 7 jours peuvent être supprimées. Une PWA installée sur l'écran d'accueil n'est pas concernée. Raison de plus pour **synchroniser** avec un serveur (module suivant).

👉 Exemple : [QuotaStockage](exemples/QuotaStockage.tsx)

## À retenir

- Données de l'application ➜ IndexedDB ; fichiers ➜ Cache Storage ; petites préférences ➜ localStorage.
- idb : IndexedDB avec des promesses et des types, très léger.
- Dexie + `useLiveQuery` : requêtes réactives, l'interface suit la base automatiquement.
- Identifiants générés côté client, booléens indexés en 0/1, stockage persistant.

---

⬅️ [PWA : manifest et service worker](../08-pwa-service-worker/README.md) · ➡️ [La synchronisation](../10-synchronisation/README.md)
