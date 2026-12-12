# 01 · 🚀 Mise en route

> 🎯 **Objectifs** : comprendre ce qu'est React, créer un projet React 19 + TypeScript avec Vite, et savoir utiliser le playground de ce cours.

## React en une phrase

React est une bibliothèque pour construire des interfaces à partir de **composants** : des fonctions qui reçoivent des données et renvoient la description de ce qui doit s'afficher. Quand les données changent, React recalcule cette description et met à jour le DOM à ta place.

```
 données (props + state) ──► composant ──► interface
          ▲                                   │
          └──────────── événements ◄──────────┘
```

Retiens ce schéma : **l'interface est une fonction de l'état**. Tu ne modifies (presque) jamais le DOM à la main : tu changes l'état, React s'occupe du reste.

## Pourquoi TypeScript ?

TypeScript ajoute des **types** à JavaScript. Dans un projet React, c'est surtout utile pour :

- décrire les **props** que chaque composant attend (l'éditeur t'avertit si tu en oublies une) ;
- avoir l'**autocomplétion** partout (événements, hooks, bibliothèques) ;
- **refactorer** sans peur : renomme une prop, le compilateur te montre tous les endroits à corriger.

Les types disparaissent à la compilation : le navigateur exécute du JavaScript normal. Vite retire les types sans les vérifier (c'est très rapide) ; la vérification est faite par ton éditeur et par la commande `tsc`.

> 💡 Ce cours utilise **TypeScript 7**, la réécriture native (en Go) du compilateur : même langage, mais une vérification environ 10 fois plus rapide.

## Prérequis

- **Node.js 22.12 ou plus** : vérifie avec `node -v`.
- Un éditeur : VS Code est conseillé, il comprend TypeScript nativement.
- Les bases du JavaScript moderne : `const`/`let`, fonctions fléchées, déstructuration, spread `...`, modules `import`/`export`, `map`/`filter`, promesses et `async`/`await`.

## Créer un projet

[Vite](https://vite.dev) est l'outil standard pour une application React côté client (Create React App est abandonné).

```bash
npm create vite@latest mon-app -- --template react-ts
cd mon-app
npm install
npm run dev
```

> 💬 **create-vite te pose 3 questions** (version 9.4) :
>
> | Question | Ce que ça veut dire | Pour le cours |
> |---|---|---|
> | *Which linter to use?* | L'outil qui repère les erreurs dans ton code. **Oxlint** (par défaut) est très rapide, **ESLint** est le classique. | **ESLint** : le module [A-06](../06-react-compiler/README.md) utilise son plugin React Hooks. |
> | *Add Vite DevTools?* | Un panneau d'inspection de Vite, actif seulement en développement (encore en version 0.x). | Au choix, sans effet sur le cours. |
> | *Install with npm and start now?* | Lance `npm install` puis `npm run dev` à ta place. | **Oui**. Tu peux alors sauter `npm install` et `npm run dev` ci-dessus. |
>
> Pour tout répondre d'avance, sans question : `npm create vite@latest mon-app -- --template react-ts --eslint --no-devtools --immediate`

Ce qui est créé :

```
mon-app/
├─ index.html        ← la page, qui charge /src/main.tsx
├─ package.json
├─ tsconfig.json     ← configuration de TypeScript
├─ vite.config.ts    ← configuration de Vite (plugins…)
└─ src/
   ├─ main.tsx       ← monte React dans <div id="root">
   └─ App.tsx        ← ton premier composant
```

Le fichier `src/main.tsx` :

```tsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.tsx'

// Le "!" dit à TypeScript : « je sais que cet élément existe ».
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
```

> ⚠️ `<StrictMode>` n'affiche rien. En développement, il exécute certains rendus et effets **deux fois** pour t'aider à repérer les bugs. Si tu vois un `console.log` en double, c'est normal.

## Utiliser ce cours

Pour lancer le cours en local, à la racine du dépôt du cours :

```bash
npm install          # installe le playground et le projet final
npm run playground   # ouvre http://localhost:5173
```

Pour chaque module :

1. 📖 Lis la **leçon** (tu gagnes 10 XP en la marquant comme lue).
2. 🧪 Ouvre les **exemples** : chacun est un petit fichier `.tsx` autonome dans `cours/…/exemples/`. Ouvre-le dans ton éditeur, modifie-le, le résultat se met à jour instantanément. Chaque fichier se termine par des **défis**.
3. 🎯 Fais le **quiz** : 80 % de bonnes réponses valident le module.

Premier exemple : [Bonjour](exemples/Bonjour.tsx).

## Les outils de développement

Installe l'extension **React Developer Tools** (Chrome, Firefox ou Edge). Elle ajoute deux onglets aux outils du navigateur :

- **Components** : l'arbre de tes composants, avec leurs props et leur state, modifiables en direct.
- **Profiler** : enregistre ce qui se re-rend et combien de temps cela prend.

---

➡️ Suite : [JSX, composants et props](../02-jsx-composants-props/README.md)
