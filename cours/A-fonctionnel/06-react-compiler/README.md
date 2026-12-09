# 06 · 🤖 Le React Compiler

> 🎯 **Objectifs** : comprendre pourquoi un composant se re-rend, ce que faisaient `memo`, `useMemo` et `useCallback`, et comment le **React Compiler 1.0** les rend presque inutiles.

## Quand un composant se re-rend-il ?

Un composant se re-rend quand :

1. son **state** change ;
2. son **parent** se re-rend (même si ses props n'ont pas changé !) ;
3. un **contexte** qu'il lit change.

Le point 2 surprend souvent : taper dans un champ du parent re-rend **tous** ses enfants. C'est en général très rapide, mais avec un enfant coûteux (grande liste, graphique), l'interface peut ramer.

## L'ancienne méthode : mémoïser à la main

```tsx
const ListeLente = memo(function ListeLente({ items, onClic }: Props) { … })  // saute le rendu si props identiques

function Parent() {
  const [filtre, setFiltre] = useState('')
  const items = useMemo(() => trier(donnees), [donnees])          // même tableau entre les rendus
  const onClic = useCallback((id: string) => ouvrir(id), [])     // même fonction entre les rendus
  return <ListeLente items={items} onClic={onClic} />
}
```

Il fallait les trois ensemble, gérer les tableaux de dépendances, et un seul oubli annulait tout. Fastidieux et source de bugs.

## Le React Compiler

Le **React Compiler** (version 1.0 stable) est un plugin de build qui analyse tes composants et **ajoute automatiquement** cette mémoïsation, de façon plus fine qu'à la main (il peut même mémoïser après un `return` anticipé). Tu écris du React simple, il l'optimise.

### Installation avec Vite 8

```bash
npm install -D @rolldown/plugin-babel @babel/core babel-plugin-react-compiler
```

```ts
// vite.config.ts
import babel from '@rolldown/plugin-babel'
import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), babel({ presets: [reactCompilerPreset()] })],
})
```

> 💡 `@vitejs/plugin-react` 6 propose aussi `react({ compiler: true })`, qui utilise un portage du compilateur en Rust (plus rapide, encore expérimental).

### Adoption progressive

Le mode `annotation` ne compile que les composants qui commencent par la directive `"use memo"` :

```ts
reactCompilerPreset({ compilationMode: 'annotation' })
```

```tsx
function Tableau() {
  'use memo'
  …
}
```

À l'inverse, `"use no memo"` exclut un composant précis. **Le playground de ce cours utilise le mode `annotation`** pour te montrer la différence ; le projet final compile tout.

👉 Exemple : [AvecEtSansCompilateur](exemples/AvecEtSansCompilateur.tsx)

## Les règles de React, plus importantes que jamais

Le compilateur suppose que ton code respecte les **règles de React**. Sinon, il saute le composant (sans casser l'application).

- Les composants et hooks sont **purs** : même entrée, même sortie, pas d'effet de bord pendant le rendu.
- On ne **mute** jamais props, state ou valeurs passées aux hooks.
- On ne lit pas `ref.current` pendant le rendu.
- Les hooks sont appelés au premier niveau, jamais conditionnellement.

Pour les détecter, active le plugin ESLint officiel (le preset `recommended` inclut les règles du compilateur) :

```bash
npm install -D eslint-plugin-react-hooks
```

```js
// eslint.config.js
import reactHooks from 'eslint-plugin-react-hooks'
export default [reactHooks.configs.flat.recommended]
```

## Et `useMemo` / `useCallback`, alors ?

- Dans un **nouveau** code compilé : tu peux t'en passer dans l'immense majorité des cas.
- Dans un code **existant** : laisse-les, le compilateur les respecte. Les retirer peut changer le comportement d'un effet qui en dépend.
- Ils restent utiles comme « échappatoire » pour garantir qu'une valeur passée en dépendance d'effet est stable.

> 🔍 Dans les React DevTools, un composant optimisé par le compilateur porte le badge **Memo ✨**.

## À retenir

- Un parent qui se re-rend re-rend ses enfants.
- Le React Compiler mémoïse automatiquement : plus besoin de `memo`/`useMemo`/`useCallback` dans le nouveau code.
- Il exige des composants purs qui respectent les règles de React : active le lint.

---

⬅️ [Les nouveautés de React 19](../05-nouveautes-react-19/README.md) · ➡️ [L'écosystème](../07-ecosysteme/README.md)
