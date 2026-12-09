# 02 · 🌗 Thèmes clair, sombre et système

> 🎯 **Objectifs** : construire un thème avec des **variables CSS**, respecter la préférence du système, laisser l'utilisateur choisir (clair, sombre ou système), **mémoriser** ce choix sans **flash** au chargement, et soigner la bascule avec une animation.

## Le thème, ce ne sont que des variables

Si tes composants n'utilisent que des **tokens sémantiques** (module précédent), changer de thème revient à changer la valeur de ces tokens :

```css
:root {
  --fond: #ffffff;
  --texte: #1e1b3a;
  --surface: #f4f2ff;
  --accent: #6d4aff;
  color-scheme: light;                 /* barres de défilement, champs, etc. en clair */
}

[data-theme='sombre'] {
  --fond: #0f0d1f;
  --texte: #ece9ff;
  --surface: #1a1730;
  --accent: #8b74ff;                   /* un accent un peu plus clair pour garder le contraste */
  color-scheme: dark;
}

body { background: var(--fond); color: var(--texte); }
```

Il suffit ensuite de poser `data-theme="sombre"` sur `<html>` pour tout basculer.

> 💡 Un bon thème sombre n'est pas un thème clair inversé : évite le noir pur (`#000`), réduis un peu la saturation, et utilise des surfaces **plus claires** pour les éléments en relief (au lieu d'ombres, peu visibles sur fond sombre).

### Variante moderne : `light-dark()`

```css
:root { color-scheme: light dark; }                 /* suit le système */
[data-theme='clair'] { color-scheme: light; }
[data-theme='sombre'] { color-scheme: dark; }

.carte { background: light-dark(#fff, #1a1730); }   /* 1re valeur en clair, 2e en sombre */
```

## Respecter le système

Le système d'exploitation expose la préférence de l'utilisateur :

```css
@media (prefers-color-scheme: dark) { … }
```

```ts
const requete = matchMedia('(prefers-color-scheme: dark)')
requete.matches                                   // true si le système est en sombre
requete.addEventListener('change', rappel)        // si l'utilisateur change en cours de route
```

La bonne pratique : **trois choix** pour l'utilisateur, *Clair*, *Sombre* et *Système* (par défaut).

## Le hook `useTheme`

```ts
type ChoixTheme = 'clair' | 'sombre' | 'systeme'

const requete = matchMedia('(prefers-color-scheme: dark)')

function appliquer(choix: ChoixTheme) {
  const sombre = choix === 'sombre' || (choix === 'systeme' && requete.matches)
  document.documentElement.dataset.theme = sombre ? 'sombre' : 'clair'
}

export function useTheme() {
  const [choix, setChoix] = useState<ChoixTheme>(
    () => (localStorage.getItem('theme') as ChoixTheme | null) ?? 'systeme',
  )

  useEffect(() => {
    localStorage.setItem('theme', choix)
    appliquer(choix)
    if (choix !== 'systeme') return
    const surChangement = () => appliquer('systeme')
    requete.addEventListener('change', surChangement)          // suit le système en direct
    return () => requete.removeEventListener('change', surChangement)
  }, [choix])

  return [choix, setChoix] as const
}
```

C'est exactement le code du sélecteur de thème du playground (`playground/src/theme.ts`), en bas du menu !

## Pas de flash au chargement

React s'exécute **après** l'affichage du HTML. Si le thème est appliqué dans un effet, l'utilisateur qui a choisi le sombre voit un **éclair blanc** à chaque chargement. La solution : un minuscule script **bloquant** dans le `<head>`, qui pose l'attribut avant le premier affichage :

```html
<head>
  <script>
    try {
      const choix = localStorage.getItem('theme') ?? 'systeme'
      const sombre = choix === 'sombre' || (choix === 'systeme' && matchMedia('(prefers-color-scheme: dark)').matches)
      document.documentElement.dataset.theme = sombre ? 'sombre' : 'clair'
    } catch {}
  </script>
</head>
```

Regarde `playground/index.html` : c'est fait comme ça.

## Tailwind et le mode sombre

Par défaut, la variante `dark:` de Tailwind suit `prefers-color-scheme`. Pour qu'elle suive **ton** attribut :

```css
@import 'tailwindcss';
@custom-variant dark (&:where([data-theme='sombre'], [data-theme='sombre'] *));
```

```tsx
<div className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100">…</div>
```

## Les détails qui font la différence

- **`<meta name="theme-color">`** : la couleur de la barre du navigateur mobile et de la fenêtre d'une PWA installée. On peut en mettre une par thème :
  ```html
  <meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)" />
  <meta name="theme-color" content="#0f0d1f" media="(prefers-color-scheme: dark)" />
  ```
- **Images** : prévois des versions sombres (`<picture>` + `media="(prefers-color-scheme: dark)"`) ou atténue-les (`filter: brightness(.9)`).
- **Contraste** : vérifie chaque thème. Le texte courant doit atteindre un rapport de **4,5:1** (WCAG AA). Les outils du navigateur l'affichent dans le sélecteur de couleur.
- **Transition** : une petite transition sur `background-color` et `color` adoucit la bascule. Ou mieux, une **View Transition** (exemple ci-dessous).

👉 Exemples : [ThemeClairSombre](exemples/ThemeClairSombre.tsx), [BasculeCirculaire](exemples/BasculeCirculaire.tsx), [Personnalisation](exemples/Personnalisation.tsx)

## À retenir

- Thème = tokens sémantiques en variables CSS + un attribut `data-theme` sur `<html>`.
- Trois choix : clair, sombre, **système** par défaut ; `matchMedia` pour suivre le système.
- `localStorage` + script bloquant dans `<head>` = aucun flash.
- `color-scheme`, `theme-color`, contraste : les finitions.

---

⬅️ [Styler en React](../01-styler/README.md) · ➡️ [Composants accessibles](../03-accessibilite/README.md)
