# 01 · 🖌️ Styler en React : CSS Modules, Tailwind et design tokens

> 🎯 **Objectifs** : connaître les façons de styler un composant React, écrire des composants à **variantes** propres avec **CSS Modules** puis **Tailwind CSS 4**, et centraliser tes choix visuels dans des **design tokens**.

Bienvenue dans la **partie design** ! 🎨 Une application qui marche, c'est bien. Une application **agréable**, que l'on comprend sans réfléchir, c'est mieux. Cette partie te donne les outils pour y arriver.

## Le tour des options

| Approche | Exemple | ✅ | ⚠️ |
|---|---|---|---|
| Style en ligne | `style={{ color: 'red' }}` | rapide pour une valeur dynamique | pas de `:hover`, de media queries, ni de thème |
| CSS global | `import './app.css'` | simple, CSS standard | les noms de classes peuvent entrer en collision |
| **CSS Modules** | `import s from './Bouton.module.css'` | classes isolées par composant, CSS standard | un fichier de plus par composant |
| **Tailwind CSS** | `className="px-4 py-2 rounded-lg"` | très rapide, cohérent, pas de nommage | longues listes de classes |
| CSS-in-JS (runtime) | styled-components, Emotion | styles dans le JS | coût à l'exécution, peu adapté au rendu serveur |

Aujourd'hui, les deux choix les plus sûrs sont **CSS Modules** et **Tailwind**. Les deux sont gérés par Vite.

## CSS Modules

Tout fichier qui se termine par `.module.css` est un **CSS Module** : ses classes sont renommées automatiquement (`.bouton` devient par exemple `.Bouton_bouton__x7f2a`). Pas de collision possible.

```css
/* Bouton.module.css */
.bouton { padding: .6rem 1.2rem; border-radius: 999px; border: 0; font-weight: 600; }
.principal { background: var(--couleur-accent); color: white; }
.fantome { background: transparent; border: 2px solid currentColor; }
```

```tsx
import styles from './Bouton.module.css'

type Variante = 'principal' | 'fantome'

function Bouton({ variante = 'principal', ...props }: { variante?: Variante } & React.ComponentProps<'button'>) {
  return <button className={`${styles.bouton} ${styles[variante]}`} {...props} />
}
```

👉 Exemple : [BoutonCssModules](exemples/BoutonCssModules.tsx)

## Tailwind CSS 4

Tailwind fournit des **classes utilitaires** : une classe = une propriété. On compose directement dans le JSX.

```bash
npm install -D tailwindcss @tailwindcss/vite
```

```ts
// vite.config.ts
import tailwindcss from '@tailwindcss/vite'
export default defineConfig({ plugins: [react(), tailwindcss()] })
```

```css
/* src/index.css : c'est tout ! */
@import 'tailwindcss';
```

```tsx
<button className="rounded-full bg-violet-600 px-5 py-2 font-semibold text-white shadow-md transition hover:bg-violet-500 active:scale-95 disabled:opacity-50">
  Valider
</button>
```

Les **variantes** se lisent comme des préfixes : `hover:`, `focus-visible:`, `active:`, `disabled:`, `dark:`, `md:` (écran ≥ 768 px), `motion-reduce:`…

### Des composants à variantes

Pour éviter des `className` illisibles, on regroupe les classes dans un objet typé, et on les assemble avec **clsx** :

```tsx
import clsx from 'clsx'

const VARIANTES = {
  principal: 'bg-violet-600 text-white hover:bg-violet-500',
  secondaire: 'bg-violet-100 text-violet-800 hover:bg-violet-200',
  danger: 'bg-red-600 text-white hover:bg-red-500',
} as const

const TAILLES = { sm: 'px-3 py-1 text-sm', md: 'px-5 py-2', lg: 'px-7 py-3 text-lg' } as const

interface BoutonProps extends React.ComponentProps<'button'> {
  variante?: keyof typeof VARIANTES      // 'principal' | 'secondaire' | 'danger'
  taille?: keyof typeof TAILLES
}

function Bouton({ variante = 'principal', taille = 'md', className, ...props }: BoutonProps) {
  return (
    <button
      className={clsx('rounded-full font-semibold transition active:scale-95', VARIANTES[variante], TAILLES[taille], className)}
      {...props}
    />
  )
}
```

> 💡 L'extension VS Code **Tailwind CSS IntelliSense** complète les classes et affiche le CSS correspondant au survol.

👉 Exemple : [BoutonTailwind](exemples/BoutonTailwind.tsx)

## Les design tokens

Un **design token** est une décision de design qui porte un nom : `couleur-accent`, `rayon-carte`, `espace-3`, `ombre-flottante`. Au lieu d'écrire `#6d4aff` à quinze endroits, on l'écrit **une fois**. Changer de marque, ajouter un thème sombre ou harmoniser les arrondis devient trivial.

On distingue souvent deux niveaux :

- **tokens primitifs** : la palette brute (`violet-500`, `gris-900`) ;
- **tokens sémantiques** : le rôle (`fond`, `texte`, `accent`, `danger`), qui pointent vers des primitifs. **Les composants n'utilisent que ceux-là.**

Avec Tailwind 4, les tokens se déclarent **en CSS** avec `@theme`, et deviennent automatiquement des classes :

```css
@import 'tailwindcss';

@theme {
  --color-marque: oklch(58% 0.24 285);     /* ➜ bg-marque, text-marque, border-marque… */
  --radius-carte: 1.25rem;                 /* ➜ rounded-carte */
  --font-titre: 'Fredoka', sans-serif;     /* ➜ font-titre */
}
```

> 🌈 **oklch** est un espace de couleurs moderne : la luminosité (`58%`) est perçue de façon uniforme. En changeant seulement la teinte (`285`), tu obtiens une palette harmonieuse avec le même contraste.

Tu peux aussi utiliser une variable CSS existante directement dans une classe : `bg-(--pg-accent)`.

👉 Exemple : [DesignTokens](exemples/DesignTokens.tsx)

## À retenir

- CSS Modules : du CSS classique, isolé par composant.
- Tailwind 4 : une ligne d'import, des utilitaires avec variantes (`hover:`, `dark:`, `md:`).
- Composants à variantes : un objet typé + `clsx`.
- Design tokens sémantiques : une décision, un nom, un seul endroit.

---

⬅️ Partie A : [La synchronisation](../../A-fonctionnel/10-synchronisation/README.md) · ➡️ [Thèmes clair et sombre](../02-themes/README.md)
