# 02 · 🌗 Light, dark and system themes

> 🎯 **Objectives**: build a theme with **CSS variables**, respect the system preference, let the user choose (light, dark or system), **remember** that choice without a **flash** on load, and polish the switch with an animation.

## A theme is just variables

If your components only use **semantic tokens** (previous module), switching themes means changing the values of those tokens:

```css
:root {
  --background: #ffffff;
  --text: #1e1b3a;
  --surface: #f4f2ff;
  --accent: #6d4aff;
  color-scheme: light;                 /* scrollbars, fields, etc. in light mode */
}

[data-theme='dark'] {
  --background: #0f0d1f;
  --text: #ece9ff;
  --surface: #1a1730;
  --accent: #8b74ff;                   /* a slightly lighter accent to keep the contrast */
  color-scheme: dark;
}

body { background: var(--background); color: var(--text); }
```

Then you just set `data-theme="dark"` on `<html>` to switch everything.

> 💡 A good dark theme isn't an inverted light theme: avoid pure black (`#000`), lower the saturation a little, and use **lighter** surfaces for raised elements (instead of shadows, which barely show on a dark background).

### Modern variant: `light-dark()`

```css
:root { color-scheme: light dark; }                 /* follows the system */
[data-theme='light'] { color-scheme: light; }
[data-theme='dark'] { color-scheme: dark; }

.card { background: light-dark(#fff, #1a1730); }    /* 1st value in light, 2nd in dark */
```

## Respecting the system

The operating system exposes the user's preference:

```css
@media (prefers-color-scheme: dark) { … }
```

```ts
const query = matchMedia('(prefers-color-scheme: dark)')
query.matches                                   // true if the system is in dark mode
query.addEventListener('change', callback)      // if the user changes it along the way
```

Good practice: **three choices** for the user, *Light*, *Dark* and *System* (the default).

## The `useTheme` hook

```ts
type ThemeChoice = 'light' | 'dark' | 'system'

const query = matchMedia('(prefers-color-scheme: dark)')

function apply(choice: ThemeChoice) {
  const dark = choice === 'dark' || (choice === 'system' && query.matches)
  document.documentElement.dataset.theme = dark ? 'dark' : 'light'
}

export function useTheme() {
  const [choice, setChoice] = useState<ThemeChoice>(
    () => (localStorage.getItem('theme') as ThemeChoice | null) ?? 'system',
  )

  useEffect(() => {
    localStorage.setItem('theme', choice)
    apply(choice)
    if (choice !== 'system') return
    const onChange = () => apply('system')
    query.addEventListener('change', onChange)          // follows the system live
    return () => query.removeEventListener('change', onChange)
  }, [choice])

  return [choice, setChoice] as const
}
```

This is exactly the code of the playground's theme switcher (`playground/src/theme.ts`), at the bottom of the menu! (There, the values are in French: `'clair'`, `'sombre'`, `'systeme'`.)

## No flash on load

React runs **after** the HTML is displayed. If the theme is applied in an effect, a user who chose dark sees a **white flash** on every load. The solution: a tiny **blocking** script in the `<head>`, which sets the attribute before the first paint:

```html
<head>
  <script>
    try {
      const choice = localStorage.getItem('theme') ?? 'system'
      const dark = choice === 'dark' || (choice === 'system' && matchMedia('(prefers-color-scheme: dark)').matches)
      document.documentElement.dataset.theme = dark ? 'dark' : 'light'
    } catch {}
  </script>
</head>
```

Look at `playground/index.html`: that's how it is done.

## Tailwind and dark mode

By default, Tailwind's `dark:` variant follows `prefers-color-scheme`. To make it follow **your** attribute:

```css
@import 'tailwindcss';
@custom-variant dark (&:where([data-theme='dark'], [data-theme='dark'] *));
```

```tsx
<div className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100">…</div>
```

## The details that make the difference

- **`<meta name="theme-color">`**: the color of the mobile browser bar and of an installed PWA's window. You can set one per theme:
  ```html
  <meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)" />
  <meta name="theme-color" content="#0f0d1f" media="(prefers-color-scheme: dark)" />
  ```
- **Images**: provide dark versions (`<picture>` + `media="(prefers-color-scheme: dark)"`) or tone them down (`filter: brightness(.9)`).
- **Contrast**: check every theme. Body text must reach a ratio of **4.5:1** (WCAG AA). The browser tools show it in the color picker.
- **Transition**: a small transition on `background-color` and `color` softens the switch. Or better, a **View Transition** (example below).

👉 Examples: [ThemeClairSombre](exemples/en/ThemeClairSombre.tsx), [BasculeCirculaire](exemples/en/BasculeCirculaire.tsx), [Personnalisation](exemples/en/Personnalisation.tsx)

## Key takeaways

- Theme = semantic tokens as CSS variables + a `data-theme` attribute on `<html>`.
- Three choices: light, dark, **system** by default; `matchMedia` to follow the system.
- `localStorage` + a blocking script in `<head>` = no flash.
- `color-scheme`, `theme-color`, contrast: the finishing touches.

---

⬅️ [Styling in React](../01-styler/README.en.md) · ➡️ [Accessible components](../03-accessibilite/README.en.md)
