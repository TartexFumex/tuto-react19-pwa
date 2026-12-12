# 01 · 🖌️ Styling in React: CSS Modules, Tailwind and design tokens

> 🎯 **Objectives**: know the ways to style a React component, write clean components with **variants** using **CSS Modules** then **Tailwind CSS 4**, and centralize your visual choices in **design tokens**.

Welcome to the **design part**! 🎨 An app that works is good. An app that is **pleasant**, that you understand without thinking, is better. This part gives you the tools to get there.

## A tour of the options

| Approach | Example | ✅ | ⚠️ |
|---|---|---|---|
| Inline style | `style={{ color: 'red' }}` | quick for a dynamic value | no `:hover`, media queries or theming |
| Global CSS | `import './app.css'` | simple, standard CSS | class names can collide |
| **CSS Modules** | `import s from './Button.module.css'` | classes scoped per component, standard CSS | one more file per component |
| **Tailwind CSS** | `className="px-4 py-2 rounded-lg"` | very fast, consistent, no naming | long lists of classes |
| CSS-in-JS (runtime) | styled-components, Emotion | styles in JS | runtime cost, poorly suited to server rendering |

Today, the two safest choices are **CSS Modules** and **Tailwind**. Both are handled by Vite.

## CSS Modules

Any file ending in `.module.css` is a **CSS Module**: its classes are renamed automatically (`.button` becomes, say, `.Button_button__x7f2a`). No collision possible.

```css
/* Button.module.css */
.button { padding: .6rem 1.2rem; border-radius: 999px; border: 0; font-weight: 600; }
.primary { background: var(--accent-color); color: white; }
.ghost { background: transparent; border: 2px solid currentColor; }
```

```tsx
import styles from './Button.module.css'

type Variant = 'primary' | 'ghost'

function Button({ variant = 'primary', ...props }: { variant?: Variant } & React.ComponentProps<'button'>) {
  return <button className={`${styles.button} ${styles[variant]}`} {...props} />
}
```

👉 Example: [BoutonCssModules](exemples/en/BoutonCssModules.tsx)

## Tailwind CSS 4

Tailwind provides **utility classes**: one class = one property. You compose directly in the JSX.

```bash
npm install -D tailwindcss @tailwindcss/vite
```

```ts
// vite.config.ts
import tailwindcss from '@tailwindcss/vite'
export default defineConfig({ plugins: [react(), tailwindcss()] })
```

```css
/* src/index.css: that's all! */
@import 'tailwindcss';
```

```tsx
<button className="rounded-full bg-violet-600 px-5 py-2 font-semibold text-white shadow-md transition hover:bg-violet-500 active:scale-95 disabled:opacity-50">
  Confirm
</button>
```

**Variants** read like prefixes: `hover:`, `focus-visible:`, `active:`, `disabled:`, `dark:`, `md:` (screen ≥ 768 px), `motion-reduce:`…

### Components with variants

To avoid unreadable `className`s, we group the classes in a typed object and assemble them with **clsx**:

```tsx
import clsx from 'clsx'

const VARIANTS = {
  primary: 'bg-violet-600 text-white hover:bg-violet-500',
  secondary: 'bg-violet-100 text-violet-800 hover:bg-violet-200',
  danger: 'bg-red-600 text-white hover:bg-red-500',
} as const

const SIZES = { sm: 'px-3 py-1 text-sm', md: 'px-5 py-2', lg: 'px-7 py-3 text-lg' } as const

interface ButtonProps extends React.ComponentProps<'button'> {
  variant?: keyof typeof VARIANTS      // 'primary' | 'secondary' | 'danger'
  size?: keyof typeof SIZES
}

function Button({ variant = 'primary', size = 'md', className, ...props }: ButtonProps) {
  return (
    <button
      className={clsx('rounded-full font-semibold transition active:scale-95', VARIANTS[variant], SIZES[size], className)}
      {...props}
    />
  )
}
```

> 💡 The VS Code extension **Tailwind CSS IntelliSense** completes classes and shows the matching CSS on hover.

👉 Example: [BoutonTailwind](exemples/en/BoutonTailwind.tsx)

## Design tokens

A **design token** is a design decision with a name: `accent-color`, `card-radius`, `space-3`, `floating-shadow`. Instead of writing `#6d4aff` in fifteen places, you write it **once**. Rebranding, adding a dark theme or harmonizing corner radii becomes trivial.

We often distinguish two levels:

- **primitive tokens**: the raw palette (`violet-500`, `gray-900`);
- **semantic tokens**: the role (`background`, `text`, `accent`, `danger`), which point to primitives. **Components only use these.**

With Tailwind 4, tokens are declared **in CSS** with `@theme`, and automatically become classes:

```css
@import 'tailwindcss';

@theme {
  --color-brand: oklch(58% 0.24 285);     /* ➜ bg-brand, text-brand, border-brand… */
  --radius-card: 1.25rem;                 /* ➜ rounded-card */
  --font-title: 'Fredoka', sans-serif;    /* ➜ font-title */
}
```

> 🌈 **oklch** is a modern color space: lightness (`58%`) is perceived uniformly. By changing only the hue (`285`), you get a harmonious palette with the same contrast.

You can also use an existing CSS variable directly in a class: `bg-(--pg-accent)`.

👉 Example: [DesignTokens](exemples/en/DesignTokens.tsx)

## Key takeaways

- CSS Modules: classic CSS, scoped per component.
- Tailwind 4: one import line, utilities with variants (`hover:`, `dark:`, `md:`).
- Components with variants: a typed object + `clsx`.
- Semantic design tokens: one decision, one name, one place.

---

⬅️ Part A: [Syncing](../../A-fonctionnel/10-synchronisation/README.en.md) · ➡️ [Light and dark themes](../02-themes/README.en.md)
