# ⚛️ React 19 Academy : de zéro à une PWA offline-first

Un cours **interactif et en français** pour apprendre **React 19 avec TypeScript**, son écosystème, le **design d'interface** et la construction d'une **Progressive Web App qui fonctionne sans réseau**.

- 📖 **16 leçons courtes** en deux parties : fonctionnel et design
- 🧪 **55 exemples vivants**, chacun dans un petit fichier `.tsx` à modifier, avec des défis
- 🎯 **106 questions de quiz** interactives avec XP, niveaux et confettis 🎉
- 🛒 **Un projet final** complet : une liste de courses installable, offline-first et synchronisée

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

### 🛒 [Projet final : « Courses »](projet-final/README.md)

Une liste de courses qui assemble tout le cours : Dexie, outbox et synchronisation avec un petit serveur Node, service worker Workbox avec Background Sync, React Router, Actions, React Compiler, Tailwind, thèmes, Motion et View Transitions.

```bash
npm run projet
```

## Comment suivre le cours

Les deux parties peuvent se suivre **dans l'ordre** (A puis B) ou **en parallèle** (par exemple A-03 puis B-01). Pour chaque module :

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
│  └─ B-design/NN-module/         idem
├─ playground/                    l'application du cours (Vite + React 19)
└─ projet-final/                  la PWA « Courses »
```

Le playground est lui-même une petite application React : il trouve les leçons, exemples et quiz avec `import.meta.glob` (`playground/src/contenu.ts`), suit ta progression avec un store Zustand persisté, et gère son thème comme dans le module B-02. N'hésite pas à lire son code !

## Versions utilisées

Vérifiées en décembre 2026 : React **19.3**, TypeScript **7.0**, Vite **8.4**, React Router **8.5**, vite-plugin-pwa **2.0** (Workbox **7.4**), Dexie **4.4**, idb **8.0**, Zustand **5.1**, TanStack Query **5.108**, Motion **15.0**, Tailwind CSS **4.3**, Radix UI **1.8**, Sonner **2.0**, Vitest **5.1**, React Compiler **1.0**.

## Commandes

| Commande (à la racine) | Effet |
|---|---|
| `npm run playground` | lance le cours interactif |
| `npm run projet` | lance le projet final (avec son API de synchronisation) |
| `npm run typecheck` | vérifie les types de tout le dépôt |
| `npm test` | lance les tests du projet final |
| `npm run build` | construit le playground et le projet final |

Bon apprentissage ! 🚀
