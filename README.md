# ⚛️ React 19 Academy : de zéro à une PWA offline-first

Un cours **interactif et en français** pour apprendre **React 19 avec TypeScript**, son écosystème, le **design d'interface** et la construction d'une **Progressive Web App qui fonctionne sans réseau**.

- 📖 **22 leçons courtes** en trois parties : fonctionnel, design et tests automatisés
- 🧪 **71 exemples vivants**, chacun dans un petit fichier `.tsx` à modifier, avec des défis (et des tests qui se lancent d'un clic dans la partie C)
- 🎯 **142 questions de quiz** interactives avec XP, niveaux et confettis 🎉
- 🛒 **Un projet final** complet : une liste de courses installable, offline-first, synchronisée et testée

👉 **Version en ligne : [tartexfumex.github.io/tuto-react19-pwa](https://tartexfumex.github.io/tuto-react19-pwa/)**, avec le projet final sur [/courses/](https://tartexfumex.github.io/tuto-react19-pwa/courses/).

## Démarrer

Prérequis : **Node.js 22.12 ou plus**.

```bash
git clone https://github.com/TartexFumex/tuto-react19-pwa.git
cd tuto-react19-pwa
npm install
npm run playground      # le cours interactif sur http://localhost:5173
```

Ouvre ensuite le dossier dans ton éditeur : chaque exemple affiché dans le playground correspond à un fichier de `cours/`. Modifie-le, le résultat se met à jour instantanément.

> 💡 Si tu ajoutes un nouveau dossier de module, redémarre `npm run playground` pour qu'il soit détecté.

## Le programme

### ⚙️ Partie A · Fonctionnel

| # | Module | Au programme |
|---|---|---|
| 01 | [🚀 Mise en route](cours/A-fonctionnel/01-mise-en-route/README.md) | React, TypeScript, Vite, outils de développement |
| 02 | [🧩 JSX, composants et props](cours/A-fonctionnel/02-jsx-composants-props/README.md) | JSX, props typées, `children`, listes et conditions |
| 03 | [🧠 State, événements et formulaires](cours/A-fonctionnel/03-state-evenements-formulaires/README.md) | `useState`, immutabilité, formulaires contrôlés, remonter le state |
| 04 | [🪝 Les hooks essentiels](cours/A-fonctionnel/04-hooks/README.md) | `useEffect`, `useRef`, `useContext`, `useReducer`, hooks personnalisés |
| 05 | [✨ Les nouveautés de React 19](cours/A-fonctionnel/05-nouveautes-react-19/README.md) | Actions, `useActionState`, `useFormStatus`, `useOptimistic`, `use()`, `<Activity>`, `useEffectEvent` |
| 06 | [🤖 Le React Compiler](cours/A-fonctionnel/06-react-compiler/README.md) | mémoïsation automatique, règles de React |
| 07 | [🧭 L'écosystème](cours/A-fonctionnel/07-ecosysteme/README.md) | React Router 8, Zustand 5, TanStack Query 5, Vitest |
| 08 | [📲 PWA : manifest et service worker](cours/A-fonctionnel/08-pwa-service-worker/README.md) | vite-plugin-pwa, Workbox, stratégies de cache |
| 09 | [🗄️ Stockage hors ligne](cours/A-fonctionnel/09-stockage-indexeddb/README.md) | IndexedDB, idb, Dexie, `useLiveQuery` |
| 10 | [🔄 La synchronisation](cours/A-fonctionnel/10-synchronisation/README.md) | outbox, pierres tombales, conflits, Background Sync |

### 🎨 Partie B · Design

| # | Module | Au programme |
|---|---|---|
| 01 | [🖌️ Styler en React](cours/B-design/01-styler/README.md) | CSS Modules, Tailwind CSS 4, variantes, design tokens |
| 02 | [🌗 Thèmes](cours/B-design/02-themes/README.md) | clair / sombre / système, sans flash, bascule animée |
| 03 | [♿ Composants accessibles](cours/B-design/03-accessibilite/README.md) | clavier, focus, ARIA, Radix UI |
| 04 | [🎬 Animations](cours/B-design/04-animations/README.md) | CSS, Motion, `<ViewTransition>`, mouvement réduit |
| 05 | [🧭 UX des états](cours/B-design/05-ux-etats/README.md) | chargement, vide, erreur, toasts, annuler plutôt que confirmer |
| 06 | [📱 UX d'une PWA](cours/B-design/06-ux-pwa/README.md) | mobile-first, installation, hors ligne, mise à jour |

### 🧪 Partie C · Tests automatisés

| # | Module | Au programme |
|---|---|---|
| 01 | [🧭 Pourquoi et quoi tester](cours/C-tests/01-pourquoi-tester/README.md) | pyramide des tests, Vitest, lire un test rouge, Arrange / Act / Assert |
| 02 | [🧮 Tester la logique](cours/C-tests/02-tester-la-logique/README.md) | fonctions pures, reducers, matchers, `vi.fn()`, tableaux de cas, temps |
| 03 | [🧩 Tester des composants](cours/C-tests/03-tester-des-composants/README.md) | Testing Library, `getByRole`, user-event, jest-dom, formulaires |
| 04 | [⏳ Asynchrone et React 19](cours/C-tests/04-asynchrone-et-react-19/README.md) | `findBy`, `waitFor`, promesses pilotées, Suspense, Actions, `useOptimistic` |
| 05 | [📴 Tester l'offline-first](cours/C-tests/05-tester-l-offline-first/README.md) | fusion, fake-indexeddb, outbox, faux serveur, simuler le réseau |
| 06 | [🎭 Bout en bout et CI](cours/C-tests/06-e2e-et-ci/README.md) | Playwright, vrai hors ligne, mobile, axe, GitHub Actions |

Les exemples de la partie C embarquent un mini-lanceur de tests ([mini-vitest.tsx](cours/C-tests/mini-vitest.tsx)) qui imite Vitest **dans le navigateur** : clique sur « ▶ Lancer les tests », casse le code, relance.

### 🛒 [Projet final : « Courses »](projet-final/README.md)

Une liste de courses qui assemble tout le cours : Dexie, outbox et synchronisation avec un petit serveur Node, service worker Workbox avec Background Sync, React Router, Actions, React Compiler, Tailwind, thèmes, Motion et View Transitions.

```bash
npm run projet
```

## Comment suivre le cours

Les parties A et B peuvent se suivre **dans l'ordre** ou **en parallèle** (par exemple A-03 puis B-01). La partie C s'appuie sur les deux : garde-la pour la fin, ou picore ses modules au fil de l'eau (C-02 après A-04, C-05 après A-10…). Pour chaque module :

1. 📖 lis la **leçon** et marque-la comme lue (+10 XP) ;
2. 🧪 ouvre les **exemples**, puis relève les **défis** écrits en bas de chaque fichier ;
3. 🎯 passe le **quiz** : 80 % de bonnes réponses valident le module ✅.

Ta progression (XP, niveau, modules validés) est enregistrée dans ton navigateur.

## Structure du dépôt

```
tuto-react19-pwa/
├─ cours/
│  ├─ types.ts                    le format des quiz
│  ├─ A-fonctionnel/NN-module/    README.md (leçon) · exemples/*.tsx · quiz.ts
│  ├─ B-design/NN-module/         idem
│  └─ C-tests/NN-module/          idem, + mini-vitest.tsx (le lanceur de tests du navigateur)
├─ .github/workflows/             CI : types, tests, E2E, puis publication sur GitHub Pages
├─ scripts/construire-pages.mjs   assemble le site Pages (playground + projet final)
├─ playground/                    l'application du cours (Vite + React 19)
└─ projet-final/                  la PWA « Courses »
```

Le playground est lui-même une petite application React : il trouve les leçons, exemples et quiz avec `import.meta.glob` (`playground/src/contenu.ts`), suit ta progression avec un store Zustand persisté, et gère son thème comme dans le module B-02. N'hésite pas à lire son code !

### Version anglaise

Le playground a un sélecteur **FR / EN** en bas du menu. Les textes de l'interface sont dans `playground/src/textes.ts`. Pour traduire un module, on ajoute à côté des fichiers français :

- `README.en.md` (la leçon, avec `🎯 **Objectives**`),
- `quiz.en.ts` (le même nombre de questions, dans le même ordre),
- `exemples/en/Nom.tsx` (même nom de fichier que l'exemple français).

Dans la partie C, les exemples anglais passent `langue="en"` à `<LanceurDeTests>` : le bouton, le bilan et les messages d'erreur de mini-vitest sont alors en anglais.

Tout le cours est traduit. Le code du projet final reste en français.

Ce qui n'est pas encore traduit s'affiche en français, avec un avertissement.

## Versions utilisées

Vérifiées en décembre 2026 : React **19.3**, TypeScript **7.0**, Vite **8.4**, React Router **8.5**, vite-plugin-pwa **2.0** (Workbox **7.4**), Dexie **4.4**, idb **8.0**, Zustand **5.1**, TanStack Query **5.108**, Motion **15.0**, Tailwind CSS **4.3**, Radix UI **1.8**, Sonner **2.0**, Vitest **5.1**, Testing Library **16.3**, Playwright **1.65**, React Compiler **1.0**.

## Commandes

| Commande (à la racine) | Effet |
|---|---|
| `npm run playground` | lance le cours interactif |
| `npm run projet` | lance le projet final (avec son API de synchronisation) |
| `npm run typecheck` | vérifie les types de tout le dépôt |
| `npm test` | tests Vitest du playground (contenu du cours, exemples) et du projet final |
| `npm run test:e2e` | tests de bout en bout du projet final (Playwright, Chrome) |
| `npm run build` | construit le playground et le projet final |
| `npm run pages` | construit le site GitHub Pages dans `_site/` |

## Tests et publication

Chaque push et chaque pull request lancent [le workflow GitHub Actions](.github/workflows/ci-et-pages.yml) : vérification des types, tests Vitest, tests Playwright. Sur `main`, si tout est vert, le site est publié sur GitHub Pages. Les tests du playground vérifient aussi **le cours lui-même** : chaque leçon a un titre et des objectifs, chaque lien pointe vers un fichier qui existe, chaque quiz est cohérent, chaque exemple s'affiche sans erreur, et les tests embarqués de la partie C sont tous verts.

> 🔧 Pour activer la publication : *Settings › Pages › Source : **GitHub Actions***.

Bon apprentissage ! 🚀
