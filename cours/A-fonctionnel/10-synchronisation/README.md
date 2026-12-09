# 10 · 🔄 La synchronisation offline-first

> 🎯 **Objectifs** : écrire d'abord en local puis synchroniser, mettre en place une **file d'attente** (outbox), une synchronisation **incrémentale**, gérer les **suppressions** et les **conflits**, et déclencher la synchro au bon moment (**Background Sync**, retour du réseau).

## Le principe

```
                 ┌──────────── écriture instantanée ────────────┐
  Interface ─────┤                                               ▼
     ▲           │                                     IndexedDB (Dexie)
     │           │                                     ├─ articles      ← source de vérité de l'UI
     └── useLiveQuery ◄────────────────────────────────┤
                                                       └─ outbox        ← modifications à envoyer
                                                              │
                                        quand le réseau est là ▼
                                                       Serveur  ⇄  autres appareils
```

1. L'interface **lit** toujours la base locale (avec `useLiveQuery`) : elle est instantanée, réseau ou pas.
2. Chaque **écriture** modifie la base locale **et** ajoute une entrée dans une table `outbox` (« boîte d'envoi »), **dans la même transaction**.
3. Un **moteur de synchronisation** vide l'outbox vers le serveur (*push*), puis récupère les changements des autres appareils (*pull*).

L'utilisateur ne voit jamais de spinner : au pire, un petit indicateur « 3 modifications en attente ».

## 1. Écrire en local + outbox

```ts
db.version(1).stores({
  articles: 'id, modifieLe',
  outbox: '++seq',                 // auto-incrément : l'ordre d'envoi est conservé
  meta: 'cle',                     // pour stocker le curseur de synchro
})

export async function ajouterArticle(nom: string) {
  const article = { id: crypto.randomUUID(), nom, pris: 0, supprime: 0, modifieLe: Date.now() }
  await db.transaction('rw', db.articles, db.outbox, async () => {
    await db.articles.put(article)
    await db.outbox.add({ article })        // ce qu'il faudra envoyer
  })
  demanderSynchro()                          // essaie tout de suite si possible
}
```

> 💡 La **transaction** garantit qu'on n'a jamais un article modifié sans son entrée dans l'outbox (ou l'inverse), même si l'onglet se ferme au milieu.

## 2. Les suppressions : les « pierres tombales »

Si on supprime vraiment un article en local, comment dire au serveur (et aux autres appareils) qu'il a disparu ? On le **marque** comme supprimé (`supprime: 1`) et on synchronise cette modification comme une autre. L'interface filtre les articles supprimés. On parle de **tombstone** (pierre tombale).

## 3. Push puis pull, de façon incrémentale

```ts
async function synchroniser() {
  // PUSH : on envoie les modifications en attente
  const enAttente = await db.outbox.toArray()
  const depuis = (await db.meta.get('curseur'))?.valeur ?? 0

  const reponse = await fetch('/api/sync', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ changements: enAttente.map((e) => e.article), depuis }),
  })
  if (!reponse.ok) throw new Error('Synchro refusée')
  const { changements, curseur } = await reponse.json()

  await db.transaction('rw', db.articles, db.outbox, db.meta, async () => {
    // on retire de l'outbox ce qui a été envoyé (et seulement ça)
    await db.outbox.bulkDelete(enAttente.map((e) => e.seq))
    // PULL : on applique ce qui a changé ailleurs depuis notre dernier passage
    for (const distant of changements) await fusionner(distant)
    await db.meta.put({ cle: 'curseur', valeur: curseur })
  })
}
```

Le **curseur** (un numéro de version ou une date côté serveur) évite de tout retélécharger : on ne demande que ce qui a changé **depuis** la dernière synchro.

## 4. Les conflits

Deux appareils modifient le même article hors ligne. Lequel gagne ? Les stratégies courantes :

| Stratégie | Principe | Quand |
|---|---|---|
| **Last-write-wins** (LWW) | La modification la plus récente (`modifieLe`) gagne | Données simples ; la plus utilisée |
| Fusion par champ | LWW, mais champ par champ (l'un change le nom, l'autre coche : on garde les deux) | Objets avec des champs indépendants |
| Demander à l'utilisateur | On garde les deux versions et on affiche un choix | Documents importants |
| CRDT | Structures qui fusionnent mathématiquement sans conflit (Yjs, Automerge) | Édition collaborative en temps réel |

```ts
async function fusionner(distant: Article) {
  const local = await db.articles.get(distant.id)
  const enAttente = await db.outbox.filter((e) => e.article.id === distant.id).count()
  // une modification locale plus récente, pas encore envoyée, l'emporte
  if (local && enAttente > 0 && local.modifieLe > distant.modifieLe) return
  await db.articles.put(distant)
}
```

> ⚠️ `modifieLe` vient de l'horloge de l'appareil, qui peut être fausse. Pour plus de robustesse, le serveur peut attribuer un numéro de version. LWW suffit pour une liste de courses !

👉 Exemple : [SimulateurSynchro](exemples/SimulateurSynchro.tsx) : deux téléphones, un serveur, des coupures réseau et des conflits à résoudre.

## 5. Quand synchroniser ?

| Déclencheur | Comment |
|---|---|
| Juste après une écriture | appel direct de `synchroniser()` (si en ligne) |
| Au retour du réseau | `window.addEventListener('online', synchroniser)` |
| Au retour sur l'application | `document.addEventListener('visibilitychange', …)` |
| Régulièrement | `setInterval(synchroniser, 30_000)` pour récupérer les changements des autres |
| **Application fermée** | **Background Sync** (service worker) |

### Background Sync

La **Background Sync API** permet de demander au navigateur : « réveille mon service worker dès que le réseau revient », **même si l'onglet a été fermé**.

```ts
// Dans la page
const registration = await navigator.serviceWorker.ready
if ('sync' in registration) await registration.sync.register('synchro-courses')

// Dans le service worker (sw.ts, stratégie injectManifest)
self.addEventListener('sync', (event) => {
  if (event.tag === 'synchro-courses') event.waitUntil(synchroniser())
})
```

Comme Dexie fonctionne aussi dans un service worker, **le même code** `synchroniser()` est partagé entre la page et le service worker.

> ⚠️ Background Sync n'existe que dans les navigateurs basés sur **Chromium** (Chrome, Edge, Android). Firefox et Safari ne l'ont pas : c'est pourquoi on garde **toujours** les déclencheurs côté page (online, visibilité, intervalle). C'est de l'**amélioration progressive**.

> 💡 Workbox propose aussi `BackgroundSyncPlugin`, qui rejoue automatiquement des requêtes `POST` échouées. Pratique pour un formulaire « fire and forget » ; pour une vraie application offline-first, l'outbox dans IndexedDB donne plus de contrôle (affichage des modifications en attente, fusion, conflits).

### Éviter les synchros simultanées

Plusieurs déclencheurs peuvent tomber en même temps, et plusieurs onglets peuvent tourner. La **Web Locks API** garantit qu'une seule synchro s'exécute à la fois, même entre onglets et service worker :

```ts
await navigator.locks.request('synchro', { ifAvailable: true }, async (verrou) => {
  if (!verrou) return            // une autre synchro est déjà en cours
  await synchroniserVraiment()
})
```

## À retenir

- L'interface lit et écrit **en local** ; une **outbox** garde les modifications à envoyer.
- Écriture + outbox dans **la même transaction** ; suppressions = **tombstones**.
- Push puis pull **incrémental** avec un curseur ; conflits en **last-write-wins** pour commencer.
- Background Sync quand c'est possible, déclencheurs côté page **toujours** ; un verrou contre les synchros concurrentes.

Le **projet final** met tout cela en œuvre. 🎉

---

⬅️ [Stockage hors ligne](../09-stockage-indexeddb/README.md) · ➡️ Partie B : [Styler en React](../../B-design/01-styler/README.md)
