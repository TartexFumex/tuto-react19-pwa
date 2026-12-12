# 01 · 🚀 Getting started

> 🎯 **Objectives**: understand what React is, create a React 19 + TypeScript project with Vite, and learn how to use this course's playground.

## React in one sentence

React is a library for building user interfaces out of **components**: functions that receive data and return a description of what should be displayed. When the data changes, React recomputes that description and updates the DOM for you.

```
 data (props + state) ──► component ──► interface
          ▲                                 │
          └──────────── events ◄────────────┘
```

Remember this diagram: **the interface is a function of the state**. You (almost) never modify the DOM by hand: you change the state, and React takes care of the rest.

## Why TypeScript?

TypeScript adds **types** to JavaScript. In a React project, it is mostly useful to:

- describe the **props** each component expects (your editor warns you if you forget one);
- get **autocompletion** everywhere (events, hooks, libraries);
- **refactor** without fear: rename a prop, and the compiler shows you every place to fix.

Types disappear at compile time: the browser runs plain JavaScript. Vite strips the types without checking them (which is very fast); checking is done by your editor and by the `tsc` command.

> 💡 This course uses **TypeScript 7**, the native rewrite (in Go) of the compiler: same language, but type checking about 10 times faster.

## Prerequisites

- **Node.js 22.12 or later**: check with `node -v`.
- An editor: VS Code is recommended, it understands TypeScript out of the box.
- The basics of modern JavaScript: `const`/`let`, arrow functions, destructuring, spread `...`, `import`/`export` modules, `map`/`filter`, promises and `async`/`await`.

## Creating a project

[Vite](https://vite.dev) is the standard tool for a client-side React application (Create React App has been abandoned).

```bash
npm create vite@latest my-app -- --template react-ts
cd my-app
npm install
npm run dev
```

> 💬 **create-vite asks you 3 questions** (version 9.4):
>
> | Question | What it means | For this course |
> |---|---|---|
> | *Which linter to use?* | The tool that spots mistakes in your code. **Oxlint** (the default) is very fast, **ESLint** is the classic. | **ESLint**: module [A-06](../06-react-compiler/README.en.md) uses its React Hooks plugin. |
> | *Add Vite DevTools?* | An inspection panel for Vite, active only in development (still at version 0.x). | Your choice, no effect on the course. |
> | *Install with npm and start now?* | Runs `npm install` then `npm run dev` for you. | **Yes**. You can then skip `npm install` and `npm run dev` above. |
>
> To answer everything up front, with no questions: `npm create vite@latest my-app -- --template react-ts --eslint --no-devtools --immediate`

What gets created:

```
my-app/
├─ index.html        ← the page, which loads /src/main.tsx
├─ package.json
├─ tsconfig.json     ← TypeScript configuration
├─ vite.config.ts    ← Vite configuration (plugins…)
└─ src/
   ├─ main.tsx       ← mounts React into <div id="root">
   └─ App.tsx        ← your first component
```

The `src/main.tsx` file:

```tsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.tsx'

// The "!" tells TypeScript: "I know this element exists".
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
```

> ⚠️ `<StrictMode>` renders nothing. In development, it runs some renders and effects **twice** to help you spot bugs. If you see a `console.log` twice, that's expected.

## Using this course

To run the course locally, at the root of the course repository:

```bash
npm install          # installs the playground and the final project
npm run playground   # opens http://localhost:5173
```

For each module:

1. 📖 Read the **lesson** (you earn 10 XP by marking it as read).
2. 🧪 Open the **examples**: each one is a small self-contained `.tsx` file in `cours/…/exemples/en/`. Open it in your editor, change it, and the result updates instantly. Every file ends with **challenges**.
3. 🎯 Take the **quiz**: 80% correct answers clear the module.

First example: [Bonjour](exemples/en/Bonjour.tsx).

> 🗂️ The folder names of the repository (`cours`, `exemples`, `projet-final`…) are in French: the course was first written in French.

## Developer tools

Install the **React Developer Tools** extension (Chrome, Firefox or Edge). It adds two tabs to the browser's developer tools:

- **Components**: the tree of your components, with their props and state, editable live.
- **Profiler**: records what re-renders and how long it takes.

---

➡️ Next: [JSX, components and props](../02-jsx-composants-props/README.en.md)
