# 03 · ♿ Composants accessibles

> 🎯 **Objectifs** : écrire des interfaces utilisables **au clavier** et avec un **lecteur d'écran**, gérer le **focus**, annoncer les changements, et s'appuyer sur des **primitives accessibles** (Radix) pour les composants complexes.

L'accessibilité n'est pas un bonus : c'est de l'**UX pour tout le monde**. Un bon contraste aide en plein soleil, la navigation au clavier aide les utilisateurs pressés, des libellés clairs aident tout le monde. Et c'est souvent une obligation légale (en France, le RGAA).

## Règle n° 1 : le bon élément HTML

La plupart des problèmes disparaissent avec le **bon élément** :

| ❌ | ✅ | Ce que tu gagnes |
|---|---|---|
| `<div onClick>` | `<button>` | focus au clavier, Entrée/Espace, rôle annoncé |
| `<div onClick={naviguer}>` | `<a href>` / `<Link>` | clic molette, « ouvrir dans un onglet », rôle lien |
| `<input placeholder="Email">` seul | `<label>Email <input /></label>` | libellé lu par le lecteur d'écran, zone de clic plus grande |
| `<div class="titre">` | `<h2>` | navigation par titres |
| des `<div>` partout | `<header>`, `<nav>`, `<main>`, `<footer>` | navigation par régions |

> 💡 La première règle d'ARIA : **ne pas utiliser ARIA** si un élément HTML natif fait déjà le travail.

## Le clavier et le focus

- Tout ce qui est cliquable doit être **atteignable avec Tab** et **activable** avec Entrée ou Espace.
- Le **focus doit être visible**. Ne supprime jamais `outline` sans le remplacer ; utilise `:focus-visible`, qui n'affiche l'anneau que pour la navigation au clavier :
  ```css
  :focus-visible { outline: 3px solid var(--accent); outline-offset: 2px; }
  ```
- Quand une modale s'ouvre, le focus doit **y entrer**, **y rester** (Tab ne doit pas partir derrière), **Échap** doit la fermer, et le focus doit **revenir** sur le bouton qui l'a ouverte.
- Après une action qui fait disparaître l'élément focalisé (suppression d'une ligne), replace le focus sur quelque chose de logique.

## ARIA, quand le HTML ne suffit pas

| Attribut | Usage |
|---|---|
| `aria-label="Fermer"` | donne un nom à un bouton qui n'a qu'une icône |
| `aria-describedby="id"` | relie un champ à son message d'aide ou d'erreur |
| `aria-invalid="true"` | signale un champ en erreur |
| `aria-expanded`, `aria-pressed`, `aria-checked` | état d'un bouton dépliant, bascule, case |
| `aria-live="polite"` | une zone dont les changements sont **annoncés** (« Article ajouté ») |
| `aria-hidden="true"` | cache un élément décoratif (emoji, icône) au lecteur d'écran |

Avec React, `useId()` génère des identifiants uniques et stables pour relier label, aide et erreur :

```tsx
const id = useId()
<label htmlFor={id}>E-mail</label>
<input id={id} aria-invalid={!!erreur} aria-describedby={`${id}-erreur`} />
<p id={`${id}-erreur`} role="alert">{erreur}</p>
```

👉 Exemples : [AnnoncesEtErreurs](exemples/AnnoncesEtErreurs.tsx), [ChasseAuxBugs](exemples/ChasseAuxBugs.tsx) 🐞

## Les composants complexes : ne réinvente pas la roue

Modale, menu déroulant, onglets, info-bulle, liste déroulante… Chacun a des règles clavier et ARIA précises ([ARIA Authoring Practices](https://www.w3.org/WAI/ARIA/apg/patterns/)). Les écrire soi-même est long et risqué. On utilise des **primitives sans style** qui gèrent tout le comportement, et on n'ajoute que le design :

- **Radix UI** (`radix-ui`) : la référence, utilisée par shadcn/ui ;
- **React Aria** (Adobe), **Ariakit**, **Base UI** : excellentes alternatives.

```bash
npm install radix-ui
```

```tsx
import { Dialog } from 'radix-ui'

<Dialog.Root>
  <Dialog.Trigger className="…">Ouvrir</Dialog.Trigger>
  <Dialog.Portal>
    <Dialog.Overlay className="fixed inset-0 bg-black/50" />
    <Dialog.Content className="fixed left-1/2 top-1/2 -translate-1/2 rounded-2xl bg-white p-6">
      <Dialog.Title>Supprimer la liste ?</Dialog.Title>
      <Dialog.Description>Cette action est définitive.</Dialog.Description>
      <Dialog.Close>Annuler</Dialog.Close>
    </Dialog.Content>
  </Dialog.Portal>
</Dialog.Root>
```

Focus piégé, Échap, retour du focus, clic à l'extérieur, `aria-modal`, titre annoncé : tout est géré. 🎁

> 💡 Le HTML natif progresse aussi : `<dialog>` avec `showModal()`, l'attribut `popover`, `<details>`/`<summary>`. Pour une modale simple, `<dialog>` est une très bonne option.

👉 Exemples : [ModaleRadix](exemples/ModaleRadix.tsx), [OngletsRadix](exemples/OngletsRadix.tsx)

## Tester l'accessibilité

1. **Débranche ta souris** 🖱️❌ : peux-tu tout faire au clavier ? Vois-tu toujours où est le focus ?
2. **Zoome à 200 %** : rien ne doit être coupé.
3. **Lighthouse** ou l'extension **axe DevTools** : détection automatique des erreurs courantes (contraste, libellés manquants…).
4. **Un lecteur d'écran** : VoiceOver (macOS/iOS, `Cmd+F5`), NVDA (Windows, gratuit), TalkBack (Android).
5. Dans les tests, **Testing Library** pousse aux bonnes pratiques : `getByRole('button', { name: 'Ajouter' })` échoue si ton bouton n'a pas de nom accessible.

## À retenir

- Le bon élément HTML d'abord : `<button>`, `<a>`, `<label>`, titres, régions.
- Clavier partout, focus toujours visible (`:focus-visible`), modales qui gèrent le focus.
- ARIA pour combler les manques : noms, descriptions, états, zones `aria-live`.
- Composants complexes ➜ primitives accessibles (Radix) + ton design.

---

⬅️ [Thèmes](../02-themes/README.md) · ➡️ [Animations](../04-animations/README.md)
