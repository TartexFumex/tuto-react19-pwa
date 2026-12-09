# 🛒 Projet final : « Courses », une liste offline-first

Une liste de courses **installable**, qui fonctionne **sans réseau** et se **synchronise toute seule** entre tes appareils. Ce projet assemble tout le cours : chaque fichier renvoie au module qui l'explique.

![Icône](public/pwa-192x192.png)

## Lancer le projet

```bash
# à la racine du dépôt
npm install
npm run projet          # http://localhost:5173 (API de synchro incluse)
```

Pour tester comme en production (service worker définitif, installation) :

```bash
cd projet-final
npm run build
npm run preview         # http://localhost:4173
```

### Tester le hors-ligne en 1 minute

1. Ajoute quelques articles. La pastille en haut passe à **✓ À jour**.
2. Outils du navigateur ➜ **Réseau** ➜ **Hors ligne**.
3. Recharge la page : elle s'affiche quand même (service worker). Ajoute et coche des articles : la pastille indique **✈️ n en attente**.
4. Repasse **en ligne** : la bannière « De retour en ligne » apparaît et l'outbox se vide.
5. Ouvre l'application dans **un second navigateur** (ou une fenêtre privée) : en 30 secondes au plus, il récupère les articles. Coche un article des deux côtés hors ligne pour provoquer un **conflit** (le plus récent gagne).

Regarde aussi les outils du navigateur, onglet **Application** : *Manifest*, *Service workers*, *Cache storage* et *IndexedDB → courses*.

## Les tests

Le projet est couvert à tous les étages de la pyramide (partie C du cours) :

| Commande (dans `projet-final/`) | Ce qui est testé | Fichiers |
|---|---|---|
| `npm test` | fusion *last-write-wins*, outbox + synchronisation avec un serveur en mémoire (Dexie sur fake-indexeddb), formulaire et liste (Testing Library) | `src/**/*.test.ts(x)` |
| `npm run test:watch` | la même chose, relancée à chaque sauvegarde | |
| `npm run test:e2e` | l'appli construite dans un vrai Chrome, sur ordinateur **et** mobile : ajout, synchro, vrai hors ligne + rechargement, annulation, réglages, accessibilité (axe) | `e2e/courses.spec.ts` |

Les tests E2E utilisent le Chrome installé sur ta machine (`channel: 'chrome'`). Sans Chrome, lance une fois `npx playwright install chromium` et retire `channel` de `playwright.config.ts`. Pour les rejouer pas à pas : `npx playwright test --ui`.

Tous ces tests tournent dans GitHub Actions à chaque push et pull request (`.github/workflows/ci-et-pages.yml`), avant toute publication.

### En ligne, sans serveur

Sur GitHub Pages, il n'y a pas de serveur de synchro : le projet y est construit avec `VITE_SANS_SERVEUR=1`. Les données restent alors sur l'appareil (pastille « 📱 Local »), et tout le reste fonctionne, hors ligne compris.

## Architecture

```
projet-final/
├─ index.html                 thème sans flash, theme-color, viewport-fit (B-02, B-06)
├─ vite.config.ts             React Compiler, Tailwind, vite-plugin-pwa, API de synchro (A-06, A-08, B-01)
├─ server/
│  ├─ api.ts                  serveur de synchronisation last-write-wins, sans dépendance (A-10)
│  └─ index.ts                version autonome : `npm run serveur`
├─ public/                    icônes PWA (dont maskable) et favicon (A-08)
└─ src/
   ├─ types.ts                le modèle Article, partagé page / service worker / serveur
   ├─ db.ts                   Dexie : articles, outbox, meta (A-09)
   ├─ actions.ts              toutes les écritures : base locale + outbox en une transaction (A-10)
   ├─ sync/
   │  ├─ fusion.ts            fonction pure de résolution des conflits (A-10)
   │  ├─ moteur.ts            push puis pull, Web Locks ; utilisé par la page ET le service worker (A-10)
   │  └─ declencheurs.ts      quand synchroniser : écriture, online, visibilité, intervalle, Background Sync
   ├─ sw.ts                   service worker Workbox (injectManifest) + évènement « sync » (A-08, A-10)
   ├─ hooks/                  useEnLigne, useTheme, useEtatSynchro, useInstallation (A-04, B-02, B-06)
   ├─ composants/
   │  ├─ Layout.tsx           en-tête, navigation en bas, Toaster (A-07, B-06)
   │  ├─ FormulaireAjout.tsx  <form action> + useActionState, rayon deviné (A-05, B-03)
   │  ├─ LigneArticle.tsx     Motion : layout, case animée, cibles de 44 px (B-04, B-06)
   │  ├─ PastilleSynchro.tsx  état de synchro discret et animé (B-06)
   │  ├─ BanniereReseau.tsx   hors ligne rassurant + retour en ligne (B-06)
   │  ├─ InviteMiseAJour.tsx  vrai useRegisterSW (A-08, B-06)
   │  ├─ EtatVide.tsx, Confettis.tsx   (B-05)
   └─ pages/
      ├─ PageListe.tsx        useLiveQuery, groupes par rayon, annuler plutôt que confirmer (A-09, B-05)
      └─ PageReglages.tsx     thème, synchro, installation, stockage persistant
```

## Comment c'est construit, étape par étape

### 1. Le modèle et la base locale

`types.ts` définit un `Article`. Trois détails viennent tout droit du module A-09 :

- `id` est un **UUID généré côté client** : un article créé hors ligne a déjà son identifiant définitif ;
- `pris` et `supprime` valent **0 ou 1** pour pouvoir être indexés ;
- `modifieLe` sert à résoudre les **conflits**.

`db.ts` déclare trois tables Dexie : `articles`, `outbox` (modifications à envoyer, dans l'ordre) et `meta` (curseur et état de synchro).

### 2. Écrire : toujours en local, toujours avec l'outbox

Aucun composant n'écrit directement dans la base : tout passe par `actions.ts`, qui écrit l'article **et** son entrée d'outbox **dans la même transaction**, puis demande une synchro. Une suppression n'efface rien : elle pose une **pierre tombale** (`supprime: 1`), ce qui rend l'**annulation** triviale (`restaurer`).

### 3. Lire : `useLiveQuery`

`PageListe` lit les articles avec `useLiveQuery`. Quand une action écrit, quand la synchro reçoit des changements, ou quand le **service worker** synchronise en arrière-plan, la liste se met à jour toute seule. Il n'y a **aucun state** pour les données.

### 4. Synchroniser

`sync/moteur.ts` envoie l'outbox (*push*), reçoit les changements depuis le dernier curseur (*pull*) et les fusionne avec `fusionner()` (last-write-wins). Un **verrou Web Locks** évite deux synchros simultanées entre onglets et service worker. L'état (`en-cours`, `ok`, `erreur`) est écrit dans la table `meta` : l'interface l'affiche avec un simple `useLiveQuery` (`useEtatSynchro`).

`sync/declencheurs.ts` décide **quand** synchroniser, et enregistre une **Background Sync** : sur Chrome et Android, le service worker (`sw.ts`) se réveille quand le réseau revient, **même application fermée**, et exécute **le même** `synchroniser()`.

### 5. Le service worker

`sw.ts` (stratégie `injectManifest`) précache le build, renvoie `index.html` pour toutes les navigations (le routeur fonctionne hors ligne), met en cache images et polices, écoute l'évènement `sync`, et accepte le message `SKIP_WAITING` envoyé par l'invite de mise à jour.

### 6. Le design

- **Tokens** Tailwind dans `styles.css` (`bg-surface`, `text-texte-doux`, `bg-accent`…) et **thème** clair, sombre ou système sans flash.
- **Motion** : les articles glissent vers « Dans le panier » (`layout`), sortent vers la droite (`exit`), la case se coche en traçant son trait.
- **UX** : état vide engageant, toasts avec **Annuler**, pastille de synchro discrète, bannière hors ligne rassurante, confettis quand tout est pris, navigation en bas et cibles de 44 px.
- **Accessibilité** : vrais `<button>`, `role="checkbox"` + `aria-checked`, libellés pour les boutons-icônes, zones `aria-live`, focus visible.

## 🏆 Défis pour aller plus loin

Classés du plus simple au plus ambitieux. Chacun réutilise un module du cours.

1. 🟢 **Rayon « Surgelés » 🧊** : ajoute-le à `RAYONS` et quelques mots-clés à `devinerRayon`.
2. 🟢 **Compteur dans l'icône** : utilise l'API Badging (`navigator.setAppBadge(n)`) pour afficher le nombre d'articles restants sur l'icône installée.
3. 🟡 **Modifier le nom** d'un article (double-clic ou appui long), avec l'action `modifier` existante.
4. 🟡 **Réordonner** les articles au doigt avec `Reorder` de Motion (ajoute un champ `ordre`).
5. 🟡 **Test de bout en bout** : dans `e2e/courses.spec.ts`, teste le bouton « Retirer de la liste » (les articles pris disparaissent, puis « Annuler » les fait revenir), sur ordinateur et mobile.
6. 🟠 **Plusieurs listes** : une table `listes`, une route `/listes/:id` avec `<Link viewTransition>`, et un `listeId` sur chaque article (pense à la migration Dexie `version(2)`).
7. 🟠 **Fusion champ par champ** : si un appareil change la quantité et l'autre coche l'article, garde les deux modifications (stocke un `modifieLe` par champ).
8. 🔴 **Partage temps réel** : remplace l'intervalle de 30 s par des Server-Sent Events (`EventSource`) qui préviennent les clients d'un changement.

Bon code, et bonnes courses ! 🛍️
