# 05 · 📴 Tester l'offline-first

> 🎯 **Objectifs** : tester une appli qui fonctionne hors ligne à tous les étages. On teste la **fusion** des données (logique pure), le **stockage local** (Dexie sur une fausse IndexedDB), la **file d'attente** (outbox) et la synchronisation avec un faux serveur, et enfin les composants qui réagissent au **réseau**.

Une appli offline-first a plus de chemins qu'une appli classique : en ligne, hors ligne, réseau qui revient, conflit entre deux appareils, panne en pleine synchro… Impossible de tout vérifier à la main. Bonne nouvelle : la structure du module [A-10](../../A-fonctionnel/10-synchronisation/README.md) a été pensée pour être testable.

## La pyramide appliquée au projet final

| Étage | Ce qu'on teste | Comment | Dans le dépôt |
|---|---|---|---|
| 🧮 Unitaire | la fusion *last-write-wins* | fonction pure | [fusion.test.ts](../../../projet-final/src/sync/fusion.test.ts) |
| 🗄️ Intégration | écritures locales + outbox + synchro | vrai Dexie sur **fake-indexeddb**, faux serveur en mémoire | [moteur.test.ts](../../../projet-final/src/sync/moteur.test.ts) |
| 🧩 Composant | la liste, le formulaire, l'annulation | Testing Library + jsdom | [PageListe.test.tsx](../../../projet-final/src/pages/PageListe.test.tsx) |
| 🎭 Bout en bout | service worker, vrai hors ligne, rechargement | Playwright | [courses.spec.ts](../../../projet-final/e2e/courses.spec.ts) (module [06](../06-e2e-et-ci/README.md)) |

## 1. La fusion : le cœur, en logique pure

La règle *last-write-wins* (module A-10) est une fonction `fusionner(local, distant, enAttente)` sans React ni IndexedDB. On liste **tous les cas** qui comptent :

- rien en local → on prend le distant ;
- le distant est plus récent → il gagne ;
- une modification locale **en attente** et plus récente → elle est protégée ;
- une suppression (pierre tombale `supprime: 1`) se fusionne comme une modification.

C'est là que les bugs de synchro sont les plus graves (données perdues !) et les tests les moins chers. Voir [TesterLaFusion](exemples/TesterLaFusion.tsx).

## 2. Le stockage : IndexedDB… sans navigateur

jsdom n'a pas d'IndexedDB. **fake-indexeddb** en fournit une implémentation complète, en mémoire :

```ts
// vitest.config.ts
test: {
  environment: 'jsdom',
  setupFiles: ['fake-indexeddb/auto', './test-setup.ts'], // indexedDB existe dans les tests
}
```

Dexie fonctionne alors normalement. La règle d'or reste l'**isolation** : chaque test part d'une base vide.

```ts
beforeEach(async () => {
  await Promise.all([db.articles.clear(), db.outbox.clear(), db.meta.clear()])
})
```

Autre option : une base au nom unique par test, supprimée ensuite (`await db.delete()`). C'est ce que fait [TesterLOutbox](exemples/TesterLOutbox.tsx), qui tourne ici sur la **vraie** IndexedDB de ton navigateur.

Ce qu'il faut vérifier :

- ✍️ chaque écriture locale crée **aussi** une entrée dans l'outbox ;
- ⚛️ les deux écritures sont **atomiques** (même transaction) : si l'une échoue, aucune n'est gardée ;
- 📤 après un envoi réussi, l'outbox est vidée ; après un **échec**, elle est **conservée** pour réessayer.

## 3. La synchro : un faux serveur en mémoire

Pour tester le moteur de synchronisation sans réseau, le projet final réutilise **la vraie logique du serveur**, en mémoire, et remplace `fetch` pour l'appeler directement :

```ts
const serveur = creerServeurSynchro(null) // pas de fichier : tout en mémoire
vi.stubGlobal('fetch', async (_url: string, init: RequestInit) =>
  Response.json(serveur.synchroniser(JSON.parse(init.body as string))),
)
```

On peut alors écrire des scénarios complets : « deux appareils modifient le même article », « l'appareil reçoit une suppression », « le réseau tombe pendant l'envoi » (`vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))`).

> ⚠️ **Le temps** : avec *last-write-wins*, deux écritures dans la même milliseconde ont le même `modifieLe`. Injecte l'horloge, ou attends quelques millisecondes entre deux écritures dans le test : un test qui échoue « une fois sur dix » est souvent un problème de temps.

## 4. Le réseau : simuler `navigator.onLine`

Un composant qui lit `navigator.onLine` et écoute `online` / `offline` se teste en **redéfinissant** la propriété puis en envoyant l'événement :

```ts
function simulerReseau(enLigne: boolean) {
  Object.defineProperty(navigator, 'onLine', { configurable: true, get: () => enLigne })
  window.dispatchEvent(new Event(enLigne ? 'online' : 'offline'))
}

act(() => simulerReseau(false))
expect(screen.getByRole('status')).toHaveTextContent('Hors ligne')
```

`act()` est nécessaire ici : c'est **toi** qui déclenches la mise à jour, pas Testing Library (module [04](../04-asynchrone-et-react-19/README.md)). N'oublie pas de restaurer la vraie propriété après le test. Voir [SimulerHorsLigne](exemples/SimulerHorsLigne.tsx).

## Ce que jsdom ne sait pas faire

| API | Dans les tests unitaires | Où la tester vraiment |
|---|---|---|
| Service worker, cache de l'appli | ❌ absente | Playwright (module 06) |
| Background Sync, Web Locks | ❌ absentes | le code doit vérifier leur présence (`'locks' in navigator`) et avoir un plan B, que l'on teste |
| `navigator.storage.estimate()` | ❌ | à simuler (`vi.stubGlobal`) |
| Vrai hors ligne + rechargement | ❌ | Playwright : `context.setOffline(true)` |

Tester un plan B est une excellente habitude : si l'API manque, l'appli doit continuer à fonctionner.

## À retenir

- La fusion est une fonction pure : teste **tous** les cas de conflit, c'est là que les données se perdent.
- `fake-indexeddb/auto` donne une IndexedDB aux tests ; chaque test part d'une base vide.
- Vérifie l'outbox : créée avec l'écriture, vidée après succès, **gardée** après échec.
- Un faux serveur en mémoire permet des scénarios de synchro complets sans réseau.
- `Object.defineProperty(navigator, 'onLine', …)` + événement `offline`, dans un `act()`.
- Service worker et vrai hors ligne : place à Playwright.

---

⬅️ [Asynchrone et React 19](../04-asynchrone-et-react-19/README.md) · ➡️ [Bout en bout et CI](../06-e2e-et-ci/README.md)
