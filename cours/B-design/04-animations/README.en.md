# 04 · 🎬 Animations: CSS, Motion and View Transitions

> 🎯 **Objectives**: know **when** to animate, master **CSS transitions**, animate enters, exits and reorders with **Motion**, build screen transitions with React 19.3's **`<ViewTransition>`** component, and **respect** motion-sensitive users.

## Why animate?

A good animation isn't decoration: it **explains**. It shows where an element comes from, where it goes, what changed, and confirms that an action was registered.

| Role | Example |
|---|---|
| **Feedback** | a button that presses down on click, a checkbox that "pops" when ticked |
| **Continuity** | a card that grows into a detail page instead of an abrupt switch |
| **Orientation** | a panel sliding in from the right: you know you can close it to the right |
| **Attention** | a badge that pulses when a sync fails |
| **Personality** | confetti when the list is done 🎉 |

A few rules of thumb:

- **Durations**: 100 to 200 ms for feedback, 200 to 400 ms for an element transition, rarely more than 500 ms.
- **Easing**: `ease-out` (fast then slow) for things that **enter**, `ease-in` for things that **leave**, **springs** for a natural feel.
- **Performance**: prefer animating `transform` and `opacity`, which the browser animates without recomputing layout.

## 1. CSS first

For simple states (hover, focus, open/closed), CSS is enough and costs nothing:

```css
.card { transition: transform .2s ease-out, box-shadow .2s; }
.card:hover { transform: translateY(-4px); box-shadow: 0 12px 24px #0002; }

@keyframes appear { from { opacity: 0; translate: 0 8px; } }
.toast { animation: appear .25s ease-out; }
```

In React, you animate by changing a **class** or an **attribute**: `data-state="open"`, `aria-expanded`, etc.

> 🆕 Modern CSS can also animate an element's appearance with `@starting-style`, and `auto` height with `interpolate-size: allow-keywords`.

👉 Example: [TransitionsCss](exemples/en/TransitionsCss.tsx): compare easings like in a race 🏁

## 2. Motion for React

CSS reaches its limits as soon as an element **disappears** (it's removed from the DOM before it can animate) or elements **move around**. **Motion** (formerly Framer Motion) solves this.

```bash
npm install motion
```

```tsx
import { motion, AnimatePresence } from 'motion/react'

// Gestures and springs
<motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} transition={{ type: 'spring', stiffness: 400, damping: 17 }} />

// Enter and exit
<AnimatePresence>
  {visible && (
    <motion.div
      key="toast"
      initial={{ opacity: 0, y: 20 }}    // starting state
      animate={{ opacity: 1, y: 0 }}     // target state
      exit={{ opacity: 0, scale: 0.9 }}  // played BEFORE removal from the DOM
    />
  )}
</AnimatePresence>

// Layout animation: the element slides to its new position
<motion.li layout key={item.id}>…</motion.li>
```

- `AnimatePresence` keeps an element in the DOM long enough to play its `exit`. Each direct child needs a `key`.
- `layout` automatically animates **any change of position or size**: sorting, filtering, adding, removing.
- `drag` makes an element draggable; `Reorder` lets you reorder a list with your finger.

👉 Examples: [MotionBases](exemples/en/MotionBases.tsx), [ListeAnimee](exemples/en/ListeAnimee.tsx)

## 3. View Transitions with `<ViewTransition>` (React 19.3)

The browser's **View Transitions API** captures the screen before and after a change, then animates between the two. React 19.3 integrates it with the `<ViewTransition>` component: any update made inside a **transition** (`startTransition`, an Action, a router navigation) animates the affected `<ViewTransition>`s.

```tsx
import { ViewTransition, startTransition, useState } from 'react'

function Gallery() {
  const [selected, setSelected] = useState<Photo | null>(null)

  return selected ? (
    // same "name" in both views ➜ the element morphs from one to the other
    <ViewTransition name={`photo-${selected.id}`}>
      <img src={selected.large} onClick={() => startTransition(() => setSelected(null))} />
    </ViewTransition>
  ) : (
    photos.map((p) => (
      <ViewTransition key={p.id} name={`photo-${p.id}`}>
        <img src={p.thumbnail} onClick={() => startTransition(() => setSelected(p))} />
      </ViewTransition>
    ))
  )
}
```

| Prop | Role |
|---|---|
| `name` | links two elements (shared element) |
| `enter` / `exit` | CSS animation class when the component appears / disappears |
| `update` | class for an in-place change |
| `default` | default class (`"none"` to disable) |

You customise the animation in CSS with the browser's pseudo-elements:

```css
::view-transition-old(.slide-out) { animation: 250ms ease-in both slide-left; }
::view-transition-new(.slide-in) { animation: 250ms ease-out both slide-right; }
```

With React Router, `<Link viewTransition>` triggers a View Transition on navigation. And if the browser doesn't support the API, the change simply happens without animation: that's **progressive enhancement**.

👉 Example: [ViewTransitionGalerie](exemples/en/ViewTransitionGalerie.tsx)

## 4. Respect `prefers-reduced-motion`

Some people (vestibular disorders, migraines) are bothered by motion. Their system exposes a **"reduce motion"** preference: respect it by replacing movement with simple fades, or by removing the animation.

```css
@media (prefers-reduced-motion: reduce) {
  .card { transition: none; }
}
```

```tsx
// Tailwind: motion-safe:animate-bounce motion-reduce:animate-none
// Motion: a global setting…
<MotionConfig reducedMotion="user">…</MotionConfig>
// …or case by case
const reduce = useReducedMotion()
<motion.div animate={{ x: reduce ? 0 : 100, opacity: 1 }} />
```

👉 Example: [MouvementReduit](exemples/en/MouvementReduit.tsx)

## Key takeaways

- An animation should **explain**: feedback, continuity, orientation.
- Short (≤ 400 ms), on `transform`/`opacity`, `ease-out` on enter.
- CSS for simple states; **Motion** for enters/exits (`AnimatePresence`), reorders (`layout`) and gestures.
- **`<ViewTransition>`** + `startTransition` for screen changes and shared elements.
- **Always** respect `prefers-reduced-motion`.

---

⬅️ [Accessible components](../03-accessibilite/README.en.md) · ➡️ [UX of states](../05-ux-etats/README.en.md)
