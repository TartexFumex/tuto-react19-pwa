# 04 · 🎬 Animations : CSS, Motion et View Transitions

> 🎯 **Objectifs** : savoir **quand** animer, maîtriser les **transitions CSS**, animer des entrées, sorties et réorganisations avec **Motion**, faire des transitions d'écran avec le composant **`<ViewTransition>`** de React 19.3, et **respecter** les utilisateurs sensibles au mouvement.

## Pourquoi animer ?

Une bonne animation n'est pas décorative : elle **explique**. Elle montre d'où vient un élément, où il va, ce qui a changé, et confirme qu'une action a été prise en compte.

| Rôle | Exemple |
|---|---|
| **Feedback** | un bouton qui s'enfonce au clic, une case qui « pop » quand on la coche |
| **Continuité** | une carte qui s'agrandit en page de détail au lieu d'un changement brutal |
| **Orientation** | un panneau qui glisse depuis la droite : on sait qu'on peut le refermer vers la droite |
| **Attention** | un badge qui pulse quand une synchro échoue |
| **Personnalité** | des confettis quand la liste est terminée 🎉 |

Quelques repères :

- **Durées** : 100 à 200 ms pour un feedback, 200 à 400 ms pour une transition d'élément, rarement plus de 500 ms.
- **Easing** : `ease-out` (rapide puis lent) pour ce qui **entre**, `ease-in` pour ce qui **sort**, des **ressorts** (*springs*) pour un rendu naturel.
- **Performance** : anime de préférence `transform` et `opacity`, que le navigateur anime sans recalculer la mise en page.

## 1. CSS d'abord

Pour les états simples (survol, focus, ouvert/fermé), le CSS suffit et ne coûte rien :

```css
.carte { transition: transform .2s ease-out, box-shadow .2s; }
.carte:hover { transform: translateY(-4px); box-shadow: 0 12px 24px #0002; }

@keyframes apparition { from { opacity: 0; translate: 0 8px; } }
.toast { animation: apparition .25s ease-out; }
```

En React, on anime en changeant une **classe** ou un **attribut** : `data-etat="ouvert"`, `aria-expanded`, etc.

> 🆕 Le CSS moderne sait aussi animer l'apparition d'un élément avec `@starting-style`, et la hauteur `auto` avec `interpolate-size: allow-keywords`.

👉 Exemple : [TransitionsCss](exemples/TransitionsCss.tsx) : compare les easings comme dans une course 🏁

## 2. Motion pour React

Le CSS montre ses limites dès qu'un élément **disparaît** (il est retiré du DOM avant d'avoir pu s'animer) ou que des éléments **changent de place**. **Motion** (anciennement Framer Motion) résout cela.

```bash
npm install motion
```

```tsx
import { motion, AnimatePresence } from 'motion/react'

// Gestes et ressorts
<motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} transition={{ type: 'spring', stiffness: 400, damping: 17 }} />

// Entrée et sortie
<AnimatePresence>
  {visible && (
    <motion.div
      key="toast"
      initial={{ opacity: 0, y: 20 }}    // état de départ
      animate={{ opacity: 1, y: 0 }}     // état cible
      exit={{ opacity: 0, scale: 0.9 }}  // joué AVANT le retrait du DOM
    />
  )}
</AnimatePresence>

// Animation de mise en page : l'élément glisse vers sa nouvelle position
<motion.li layout key={article.id}>…</motion.li>
```

- `AnimatePresence` garde un élément dans le DOM le temps de jouer son `exit`. Chaque enfant direct doit avoir une `key`.
- `layout` anime automatiquement **tout changement de position ou de taille** : tri, filtre, ajout, suppression.
- `drag` rend un élément déplaçable ; `Reorder` permet de réordonner une liste au doigt.

👉 Exemples : [MotionBases](exemples/MotionBases.tsx), [ListeAnimee](exemples/ListeAnimee.tsx)

## 3. View Transitions avec `<ViewTransition>` (React 19.3)

L'**API View Transitions** du navigateur capture l'écran avant et après un changement, puis anime entre les deux. React 19.3 l'intègre avec le composant `<ViewTransition>` : toute mise à jour faite dans une **transition** (`startTransition`, une Action, une navigation de routeur) anime les `<ViewTransition>` concernés.

```tsx
import { ViewTransition, startTransition, useState } from 'react'

function Galerie() {
  const [selection, setSelection] = useState<Photo | null>(null)

  return selection ? (
    // même "name" dans les deux vues ➜ l'élément se transforme de l'un à l'autre
    <ViewTransition name={`photo-${selection.id}`}>
      <img src={selection.grande} onClick={() => startTransition(() => setSelection(null))} />
    </ViewTransition>
  ) : (
    photos.map((p) => (
      <ViewTransition key={p.id} name={`photo-${p.id}`}>
        <img src={p.miniature} onClick={() => startTransition(() => setSelection(p))} />
      </ViewTransition>
    ))
  )
}
```

| Prop | Rôle |
|---|---|
| `name` | relie deux éléments (élément partagé) |
| `enter` / `exit` | classe CSS d'animation quand le composant apparaît / disparaît |
| `update` | classe pour une modification sur place |
| `default` | classe par défaut (`"none"` pour désactiver) |

On personnalise l'animation en CSS avec les pseudo-éléments du navigateur :

```css
::view-transition-old(.glisser-sortie) { animation: 250ms ease-in both glisser-gauche; }
::view-transition-new(.glisser-entree) { animation: 250ms ease-out both glisser-droite; }
```

Avec React Router, `<Link viewTransition>` déclenche une View Transition à la navigation. Et si le navigateur ne connaît pas l'API, le changement se fait simplement sans animation : c'est de l'**amélioration progressive**.

👉 Exemple : [ViewTransitionGalerie](exemples/ViewTransitionGalerie.tsx)

## 4. Respecter `prefers-reduced-motion`

Certaines personnes (troubles vestibulaires, migraines) sont incommodées par le mouvement. Leur système expose une préférence **« réduire les animations »** : respecte-la en remplaçant les déplacements par de simples fondus, ou en supprimant l'animation.

```css
@media (prefers-reduced-motion: reduce) {
  .carte { transition: none; }
}
```

```tsx
// Tailwind : motion-safe:animate-bounce motion-reduce:animate-none
// Motion : un réglage global…
<MotionConfig reducedMotion="user">…</MotionConfig>
// …ou au cas par cas
const reduire = useReducedMotion()
<motion.div animate={{ x: reduire ? 0 : 100, opacity: 1 }} />
```

👉 Exemple : [MouvementReduit](exemples/MouvementReduit.tsx)

## À retenir

- Une animation doit **expliquer** : feedback, continuité, orientation.
- Courtes (≤ 400 ms), sur `transform`/`opacity`, `ease-out` à l'entrée.
- CSS pour les états simples ; **Motion** pour entrées/sorties (`AnimatePresence`), réorganisations (`layout`) et gestes.
- **`<ViewTransition>`** + `startTransition` pour les changements d'écran et les éléments partagés.
- **Toujours** respecter `prefers-reduced-motion`.

---

⬅️ [Composants accessibles](../03-accessibilite/README.md) · ➡️ [UX des états](../05-ux-etats/README.md)
