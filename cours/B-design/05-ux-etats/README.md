# 05 · 🧭 UX des états : chargement, vide, erreur et retours

> 🎯 **Objectifs** : concevoir **chaque état** d'un écran (pas seulement le cas « tout va bien »), afficher des chargements qui ne clignotent pas, rédiger des erreurs utiles, donner du **feedback** avec des toasts, et préférer l'**annulation** à la confirmation.

## Les cinq états d'un écran

Un écran qui affiche des données passe par plusieurs états. Les maquettes ne montrent souvent que le dernier ; les utilisateurs, eux, les voient tous.

| État | Question de l'utilisateur | Bonne pratique |
|---|---|---|
| **Chargement** | « Est-ce que ça marche ? » | un **squelette** qui a la forme du contenu, plutôt qu'un spinner seul |
| **Vide** | « Et maintenant, je fais quoi ? » | une illustration, une phrase sympathique et **l'action** pour commencer |
| **Erreur** | « Qu'est-ce qui s'est passé ? Et je fais quoi ? » | un message humain, la cause si possible, et un bouton **Réessayer** |
| **Partiel** | « Il manque quelque chose ? » | afficher ce qu'on a, signaler ce qui manque (ex. : hors ligne) |
| **Idéal** | — | le contenu |

En TypeScript, une **union discriminée** rend impossible d'oublier un état :

```ts
type Etat<T> =
  | { statut: 'chargement' }
  | { statut: 'erreur'; erreur: Error }
  | { statut: 'succes'; donnees: T }

// dans le composant
switch (etat.statut) {
  case 'chargement': return <Squelette />
  case 'erreur': return <Erreur erreur={etat.erreur} onReessayer={recharger} />
  case 'succes': return etat.donnees.length === 0 ? <EtatVide /> : <Liste donnees={etat.donnees} />
}
```

👉 Exemple : [LesCinqEtats](exemples/LesCinqEtats.tsx)

## Des chargements qui ne clignotent pas

Un spinner qui apparaît 80 ms puis disparaît est **pire** que rien : l'œil perçoit un clignotement. Deux règles simples :

1. **N'affiche rien avant ~300 ms.** Si la réponse arrive avant, l'utilisateur ne voit aucun indicateur.
2. **Une fois affiché, garde-le au moins ~500 ms.** Il ne disparaît pas aussitôt apparu.

Avec React 19, `useTransition` aide aussi : pendant une transition, React **garde l'ancien écran** visible au lieu de le remplacer par un `fallback`. On peut simplement l'atténuer (`opacity: .6`) pendant `isPending`.

Et en offline-first ? La plupart des chargements **disparaissent** : les données viennent d'IndexedDB en quelques millisecondes. 🚀

👉 Exemple : [ChargementIntelligent](exemples/ChargementIntelligent.tsx)

## Écrire de bons messages d'erreur

| ❌ | ✅ |
|---|---|
| « Erreur 500 » | « Le serveur ne répond pas. Tes modifications sont gardées sur l'appareil et seront envoyées plus tard. » |
| « Saisie invalide » | « L'e-mail doit contenir un @ » |
| « Échec de l'opération » | « Impossible de supprimer la liste. Réessayer ? » |

- Dis **ce qui s'est passé**, **ce que ça implique**, et **quoi faire**.
- Pas de jargon, pas de culpabilisation (« Vous avez fait une erreur »).
- Place l'erreur **à côté** de ce qui l'a causée (sous le champ), et garde la saisie de l'utilisateur !

## Le feedback : les toasts

Un **toast** est une petite notification temporaire. Parfait pour confirmer une action (« Article ajouté ») ou signaler un événement d'arrière-plan (« Synchronisé ✓ »). **Sonner** est une bibliothèque de toasts simple et jolie :

```bash
npm install sonner
```

```tsx
import { Toaster, toast } from 'sonner'

<Toaster richColors position="bottom-center" />   // une fois, à la racine

toast.success('Liste partagée !')
toast.error('Impossible de se connecter')
toast.promise(enregistrer(), { loading: 'Enregistrement…', success: 'Enregistré ✓', error: 'Échec' })
```

> ⚠️ Un toast disparaît : n'y mets jamais une information **indispensable** ni une erreur qui demande une action complexe. Sonner annonce les toasts aux lecteurs d'écran.

## Annuler plutôt que confirmer

« Êtes-vous sûr ? » est une question à laquelle tout le monde répond « oui » sans lire. Pour les actions **réversibles**, il est bien plus agréable d'agir **tout de suite** et de proposer **Annuler** :

```tsx
function supprimer(article: Article) {
  retirerDeLaListe(article.id)
  toast(`${article.nom} supprimé`, {
    action: { label: 'Annuler', onClick: () => remettreDansLaListe(article) },
  })
}
```

Garde la modale de confirmation pour les actions vraiment **irréversibles** et graves (supprimer un compte).

> 💡 En offline-first, l'annulation est facile : avec les **tombstones** (module A-10), « supprimer » n'est qu'un drapeau `supprime: 1`. Annuler, c'est le remettre à 0.

👉 Exemple : [AnnulerPlutotQueConfirmer](exemples/AnnulerPlutotQueConfirmer.tsx)

## La boîte à outils du feedback

- **Instantané** (< 100 ms) : l'interface réagit au toucher (`active:scale-95`, case qui se coche).
- **Optimiste** : afficher le résultat avant la réponse (`useOptimistic`, ou écriture locale).
- **Progrès** : pour une opération longue, une barre de progression avec une estimation.
- **Célébration** : quand l'utilisateur termine quelque chose d'important (liste complète !), un peu de joie 🎉. Avec modération.

## À retenir

- Conçois **les cinq états** : chargement, vide, erreur, partiel, idéal.
- Squelettes > spinners ; pas d'indicateur avant 300 ms ; jamais de clignotement.
- Erreurs : ce qui s'est passé, ce que ça implique, quoi faire.
- Toasts pour le feedback passager ; **Annuler** plutôt que « Êtes-vous sûr ? ».

---

⬅️ [Animations](../04-animations/README.md) · ➡️ [UX d'une PWA](../06-ux-pwa/README.md)
