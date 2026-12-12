# 03 · ♿ Accessible components

> 🎯 **Objectives**: build interfaces usable **with the keyboard** and with a **screen reader**, manage **focus**, announce changes, and rely on **accessible primitives** (Radix) for complex components.

Accessibility isn't a bonus: it is **UX for everyone**. Good contrast helps in bright sunlight, keyboard navigation helps users in a hurry, clear labels help everyone. And it is often a legal requirement (the European Accessibility Act in the EU, the ADA in the US, the RGAA in France…).

## Rule #1: the right HTML element

Most problems disappear with the **right element**:

| ❌ | ✅ | What you gain |
|---|---|---|
| `<div onClick>` | `<button>` | keyboard focus, Enter/Space, announced role |
| `<div onClick={navigate}>` | `<a href>` / `<Link>` | middle click, "open in a new tab", link role |
| `<input placeholder="Email">` alone | `<label>Email <input /></label>` | label read by the screen reader, larger click area |
| `<div class="title">` | `<h2>` | navigation by headings |
| `<div>`s everywhere | `<header>`, `<nav>`, `<main>`, `<footer>` | navigation by landmarks |

> 💡 The first rule of ARIA: **don't use ARIA** if a native HTML element already does the job.

## Keyboard and focus

- Everything clickable must be **reachable with Tab** and **activatable** with Enter or Space.
- **Focus must be visible**. Never remove `outline` without replacing it; use `:focus-visible`, which only shows the ring for keyboard navigation:
  ```css
  :focus-visible { outline: 3px solid var(--accent); outline-offset: 2px; }
  ```
- When a modal opens, focus must **move into it**, **stay inside** (Tab must not go behind), **Escape** must close it, and focus must **return** to the button that opened it.
- After an action that removes the focused element (deleting a row), move focus to something logical.

## ARIA, when HTML isn't enough

| Attribute | Use |
|---|---|
| `aria-label="Close"` | gives a name to a button that only has an icon |
| `aria-describedby="id"` | links a field to its help or error message |
| `aria-invalid="true"` | flags a field in error |
| `aria-expanded`, `aria-pressed`, `aria-checked` | state of a disclosure button, toggle, checkbox |
| `aria-live="polite"` | an area whose changes are **announced** ("Item added") |
| `aria-hidden="true"` | hides a decorative element (emoji, icon) from the screen reader |

With React, `useId()` generates unique, stable identifiers to link a label, a hint and an error:

```tsx
const id = useId()
<label htmlFor={id}>Email</label>
<input id={id} aria-invalid={!!error} aria-describedby={`${id}-error`} />
<p id={`${id}-error`} role="alert">{error}</p>
```

👉 Examples: [AnnoncesEtErreurs](exemples/en/AnnoncesEtErreurs.tsx), [ChasseAuxBugs](exemples/en/ChasseAuxBugs.tsx) 🐞

## Complex components: don't reinvent the wheel

Modal, dropdown menu, tabs, tooltip, combobox… Each one has precise keyboard and ARIA rules ([ARIA Authoring Practices](https://www.w3.org/WAI/ARIA/apg/patterns/)). Writing them yourself is long and risky. We use **unstyled primitives** that handle all the behavior, and only add the design:

- **Radix UI** (`radix-ui`): the reference, used by shadcn/ui;
- **React Aria** (Adobe), **Ariakit**, **Base UI**: excellent alternatives.

```bash
npm install radix-ui
```

```tsx
import { Dialog } from 'radix-ui'

<Dialog.Root>
  <Dialog.Trigger className="…">Open</Dialog.Trigger>
  <Dialog.Portal>
    <Dialog.Overlay className="fixed inset-0 bg-black/50" />
    <Dialog.Content className="fixed left-1/2 top-1/2 -translate-1/2 rounded-2xl bg-white p-6">
      <Dialog.Title>Delete the list?</Dialog.Title>
      <Dialog.Description>This action cannot be undone.</Dialog.Description>
      <Dialog.Close>Cancel</Dialog.Close>
    </Dialog.Content>
  </Dialog.Portal>
</Dialog.Root>
```

Focus trapping, Escape, focus return, outside click, `aria-modal`, announced title: everything is handled. 🎁

> 💡 Native HTML is improving too: `<dialog>` with `showModal()`, the `popover` attribute, `<details>`/`<summary>`. For a simple modal, `<dialog>` is a very good option.

👉 Examples: [ModaleRadix](exemples/en/ModaleRadix.tsx), [OngletsRadix](exemples/en/OngletsRadix.tsx)

## Testing accessibility

1. **Unplug your mouse** 🖱️❌: can you do everything with the keyboard? Can you always see where the focus is?
2. **Zoom to 200%**: nothing should be cut off.
3. **Lighthouse** or the **axe DevTools** extension: automatic detection of common errors (contrast, missing labels…).
4. **A screen reader**: VoiceOver (macOS/iOS, `Cmd+F5`), NVDA (Windows, free), TalkBack (Android).
5. In tests, **Testing Library** pushes good practices: `getByRole('button', { name: 'Add' })` fails if your button has no accessible name.

## Key takeaways

- The right HTML element first: `<button>`, `<a>`, `<label>`, headings, landmarks.
- Keyboard everywhere, focus always visible (`:focus-visible`), modals that manage focus.
- ARIA to fill the gaps: names, descriptions, states, `aria-live` regions.
- Complex components ➜ accessible primitives (Radix) + your design.

---

⬅️ [Themes](../02-themes/README.en.md) · ➡️ [Animations](../04-animations/README.en.md)
