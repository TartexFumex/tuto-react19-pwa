# 05 · ✨ Les nouveautés de React 19

> 🎯 **Objectifs** : maîtriser les **Actions** et leurs hooks (`useActionState`, `useFormStatus`, `useOptimistic`), lire une promesse avec `use()`, et découvrir `ref` en prop, les métadonnées, `<Activity>` et `useEffectEvent`.

React 19 (puis 19.1, 19.2 et 19.3) s'attaque à un problème que tout le monde réécrivait à la main : **les mutations asynchrones**. Envoyer un formulaire, c'est gérer un état « en cours », les erreurs, la mise à jour de l'interface, les doubles clics… Les **Actions** standardisent tout cela.

## Les transitions asynchrones

Une **transition** marque une mise à jour comme non urgente. Depuis React 19, `startTransition` accepte une fonction **asynchrone** et `isPending` reste vrai jusqu'à la fin :

```tsx
const [isPending, startTransition] = useTransition()

function enregistrer() {
  startTransition(async () => {
    const erreur = await api.enregistrer(nom)
    if (erreur) return setErreur(erreur)
    setSauve(true)
  })
}
```

Une fonction lancée dans une transition s'appelle une **Action**.

## `<form action={…}>`

En React 19, la prop `action` d'un formulaire accepte une **fonction**. React l'appelle avec un objet `FormData` à l'envoi, dans une transition, et **réinitialise** le formulaire ensuite. Plus besoin de `preventDefault` ni d'un state par champ :

```tsx
<form action={async (formData) => {
  await api.ajouter(formData.get('titre') as string)
}}>
  <input name="titre" />
  <button>Ajouter</button>
</form>
```

## `useActionState` : le résultat d'une action

```tsx
const [etat, action, isPending] = useActionState(
  async (etatPrecedent: Etat, formData: FormData): Promise<Etat> => {
    const email = formData.get('email') as string
    if (!email.includes('@')) return { erreur: 'E-mail invalide' }
    await api.inscrire(email)
    return { succes: true }
  },
  { },  // état initial
)

<form action={action}>…{etat.erreur && <p>{etat.erreur}</p>}</form>
```

Ce que tu obtiens gratuitement : l'état « en cours » (`isPending`), le résultat de la dernière exécution, et des envois **mis en file** dans l'ordre.

## `useFormStatus` : l'état du formulaire parent

Un bouton d'envoi réutilisable a souvent besoin de savoir si **son** formulaire est en cours d'envoi. `useFormStatus` (importé de `react-dom`) le lit sans prop :

```tsx
import { useFormStatus } from 'react-dom'

function BoutonEnvoyer() {
  const { pending } = useFormStatus()
  return <button disabled={pending}>{pending ? 'Envoi…' : 'Envoyer'}</button>
}
```

> ⚠️ Il doit être appelé dans un composant **rendu à l'intérieur** du `<form>`, pas dans le composant qui contient le `<form>`.

👉 Exemple : [InscriptionAvecActions](exemples/InscriptionAvecActions.tsx)

## `useOptimistic` : afficher le résultat avant la réponse

Pour une interface qui paraît instantanée, on affiche **tout de suite** le résultat attendu, puis on laisse la vraie réponse le confirmer ou l'annuler :

```tsx
const [messagesOptimistes, ajouterOptimiste] = useOptimistic(
  messages,
  (actuels, nouveau: Message) => [...actuels, { ...nouveau, enCours: true }],
)

async function envoyer(formData: FormData) {
  const texte = formData.get('texte') as string
  ajouterOptimiste({ id: crypto.randomUUID(), texte })   // affiché immédiatement
  const sauve = await api.envoyer(texte)                // peut échouer…
  setMessages((m) => [...m, sauve])                     // la vraie valeur remplace l'optimiste
}
```

Quand l'action se termine (succès ou erreur), la valeur optimiste disparaît et React revient à `messages`. Si l'envoi a échoué, le message « fantôme » s'efface tout seul.

> 💡 C'est exactement la philosophie **offline-first** : l'interface n'attend pas le réseau.

👉 Exemple : [MessagerieOptimiste](exemples/MessagerieOptimiste.tsx)

## `use()` : lire une promesse ou un contexte

`use` lit la valeur d'une **promesse** pendant le rendu. Tant qu'elle n'est pas résolue, le composant **suspend** : le `<Suspense>` le plus proche affiche son `fallback`. Si elle est rejetée, l'**Error Boundary** la plus proche prend le relais.

```tsx
function Profil({ promesse }: { promesse: Promise<Utilisateur> }) {
  const utilisateur = use(promesse)
  return <h2>{utilisateur.nom}</h2>
}

<Suspense fallback={<Squelette />}>
  <Profil promesse={promesseUtilisateur} />
</Suspense>
```

> ⚠️ La promesse doit être **créée en dehors du rendu** (dans un gestionnaire d'événement, un loader de routeur, un cache…) ou mémorisée. Une promesse recréée à chaque rendu provoque une boucle infinie de suspension.

Contrairement aux autres hooks, `use` peut être appelé dans un `if` ou une boucle. Il remplace aussi `useContext` : `use(MonContexte)`.

👉 Exemple : [UsePromesse](exemples/UsePromesse.tsx)

## Les petites améliorations qui font du bien

- **`ref` est une prop normale** : plus besoin de `forwardRef`.
  ```tsx
  function Champ({ ref, ...props }: React.ComponentProps<'input'>) {
    return <input ref={ref} {...props} />
  }
  ```
- **Métadonnées** : `<title>`, `<meta>` et `<link>` rendus n'importe où sont déplacés automatiquement dans le `<head>`.
- **Nettoyage de ref** : une ref-callback peut renvoyer une fonction de nettoyage.
- **Contexte comme fournisseur** : `<MonContexte value={…}>` (vu au module 04).

👉 Exemple : [RefEtMetadonnees](exemples/RefEtMetadonnees.tsx)

## `<Activity>` (React 19.2) : cacher sans détruire

Afficher conditionnellement avec `{visible && <Onglet />}` **détruit** le composant : son state est perdu. `<Activity mode="hidden">` le cache tout en **conservant son state** (et en suspendant ses effets). Parfait pour des onglets ou pour pré-rendre l'écran suivant.

```tsx
<Activity mode={onglet === 'brouillon' ? 'visible' : 'hidden'}>
  <EditeurBrouillon />
</Activity>
```

👉 Exemple : [OngletsAvecActivity](exemples/OngletsAvecActivity.tsx)

## `useEffectEvent` (React 19.2) : lire la dernière valeur sans relancer l'effet

Parfois un effet doit lire une valeur (un thème, une préférence) **sans** être relancé quand elle change. On l'extrait dans un *Effect Event* :

```tsx
const notifier = useEffectEvent((salon: string) => {
  afficherToast(`Connecté à ${salon}`, { son: sonActive })   // lit toujours la dernière valeur
})

useEffect(() => {
  const connexion = connecter(salon)
  connexion.on('connecte', () => notifier(salon))
  return () => connexion.close()
}, [salon])   // sonActive n'est pas une dépendance : changer le son ne reconnecte pas
```

👉 Exemple : [EffectEvent](exemples/EffectEvent.tsx)

## À retenir

| Besoin | Outil |
|---|---|
| Une mutation asynchrone avec état « en cours » | `useTransition` / Action |
| Un formulaire avec résultat et erreurs | `<form action>` + `useActionState` |
| Un bouton qui connaît l'état de son formulaire | `useFormStatus` |
| Afficher le résultat avant la réponse | `useOptimistic` |
| Lire une promesse avec Suspense | `use(promesse)` |
| Cacher un écran sans perdre son state | `<Activity>` |
| Lire une valeur récente dans un effet sans le relancer | `useEffectEvent` |

---

⬅️ [Les hooks essentiels](../04-hooks/README.md) · ➡️ [Le React Compiler](../06-react-compiler/README.md)
