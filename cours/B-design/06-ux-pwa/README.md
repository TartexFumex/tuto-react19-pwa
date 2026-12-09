# 06 · 📱 UX d'une PWA : mobile, installation, hors ligne et mises à jour

> 🎯 **Objectifs** : concevoir une interface **mobile-first** agréable au doigt, proposer l'**installation** au bon moment, rendre l'état **hors ligne** et la **synchronisation** compréhensibles, et soigner l'**invite de mise à jour**.

Une PWA doit donner l'impression d'une **application native**. Ce module rassemble les détails qui font cette différence.

## Mobile-first

- **Conçois d'abord pour un petit écran**, puis enrichis pour les grands (`sm:`, `md:` avec Tailwind).
- **Cibles tactiles d'au moins 44 × 44 px**, bien espacées. Un doigt est moins précis qu'une souris.
- Les **actions principales en bas**, à portée de pouce (barre d'onglets, bouton flottant).
- **Pas de survol** sur mobile : rien d'important ne doit dépendre de `:hover`.
- Les **requêtes de conteneur** (`@container`) adaptent un composant à la place **dont il dispose**, pas à la taille de l'écran : une même carte peut vivre dans une colonne étroite ou une page large.

```tsx
<div className="@container">
  <article className="flex flex-col gap-2 @md:flex-row">…</article>   {/* en ligne si le conteneur ≥ 28rem */}
</div>
```

### Une fois installée

En mode `standalone`, il n'y a plus de barre d'adresse ni de bouton « retour » du navigateur. Pense à :

- un **bouton retour** dans ton interface si la navigation est profonde ;
- les **zones sûres** des téléphones à encoche : `padding-bottom: env(safe-area-inset-bottom)` (avec `<meta name="viewport" content="…, viewport-fit=cover">`) ;
- adapter le style au mode installé : `@media (display-mode: standalone) { … }` ;
- empêcher le « rebond » qui recharge la page : `overscroll-behavior-y: contain` ;
- `user-select: none` sur les boutons, pour éviter les sélections accidentelles au long appui.

👉 Exemple : [CarteAdaptative](exemples/CarteAdaptative.tsx) (redimensionne le conteneur !)

## Proposer l'installation

Sur Chrome, Edge et Android, le navigateur émet l'événement **`beforeinstallprompt`** quand la PWA est installable. On peut l'intercepter pour afficher **notre propre bouton**, au bon moment :

```ts
function useInstallation() {
  const [evenement, setEvenement] = useState<BeforeInstallPromptEvent | null>(null)

  useEffect(() => {
    const surPrompt = (e: Event) => {
      e.preventDefault()                        // on empêche la mini-barre automatique
      setEvenement(e as BeforeInstallPromptEvent)
    }
    window.addEventListener('beforeinstallprompt', surPrompt)
    return () => window.removeEventListener('beforeinstallprompt', surPrompt)
  }, [])

  async function installer() {
    if (!evenement) return
    await evenement.prompt()                    // affiche la fenêtre native
    setEvenement(null)
  }

  return { installable: evenement !== null, installer }
}
```

- **Le bon moment** : pas à la première seconde ! Après une action réussie (« Ta première liste est prête ! Installer l'application pour l'avoir sous la main ? »).
- **iOS/Safari** n'émet pas cet événement : l'installation passe par **Partager → Sur l'écran d'accueil**. Affiche une petite aide illustrée pour ces utilisateurs.
- Ne propose plus l'installation si l'application **est déjà installée** : `matchMedia('(display-mode: standalone)').matches`.

👉 Exemple : [BoutonInstallation](exemples/BoutonInstallation.tsx)

## Rendre le hors-ligne compréhensible

En offline-first, être hors ligne n'est **pas une erreur**. Le message doit rassurer, pas alarmer :

| ❌ | ✅ |
|---|---|
| bannière rouge « Pas de connexion ! » | pastille discrète « Hors ligne · tes modifications sont gardées » |
| bloquer les boutons | tout reste utilisable |
| rien quand le réseau revient | « De retour en ligne · synchronisation… ✓ » pendant 2 secondes |

Et montre l'**état de synchronisation**, sans en faire trop : une petite icône qui indique *à jour*, *n modifications en attente*, *synchronisation en cours* ou *échec, nouvelle tentative bientôt*.

👉 Exemples : [BanniereHorsLigne](exemples/BanniereHorsLigne.tsx), [IndicateurSynchro](exemples/IndicateurSynchro.tsx)

## L'invite de mise à jour

Rappel du module A-08 : une nouvelle version du service worker **attend** que l'utilisateur la laisse s'activer. Avec `registerType: 'prompt'`, `useRegisterSW` te donne `needRefresh` et `updateServiceWorker()`. L'UX :

- une **carte discrète** (pas une modale bloquante) : « ✨ Nouvelle version disponible » + **Mettre à jour** + **Plus tard** ;
- jamais de rechargement **automatique** pendant que l'utilisateur tape quelque chose ;
- au premier chargement, un toast « ✅ Prête à fonctionner hors ligne » rassure.

👉 Exemple : [InviteMiseAJour](exemples/InviteMiseAJour.tsx)

## Les finitions « app native »

- `theme_color` et `background_color` cohérents avec ton thème (écran de démarrage sur Android).
- Des **icônes maskables** soignées et un **nom court** lisible sous l'icône.
- Des **transitions entre écrans** (View Transitions) plutôt que des changements brutaux.
- Le **retour haptique** sur Android : `navigator.vibrate?.(10)` au moment de cocher un article (avec parcimonie).
- Des **raccourcis** (`shortcuts` dans le manifest) : un appui long sur l'icône propose « Nouvelle liste ».

## À retenir

- Mobile-first : cibles de 44 px, actions en bas, pas de dépendance au survol, `@container`.
- Installation : intercepter `beforeinstallprompt`, proposer **au bon moment**, aide spécifique iOS.
- Hors ligne = état normal : rassurer, ne rien bloquer, montrer la synchro discrètement.
- Mise à jour : carte discrète, jamais de rechargement forcé.

Tu as maintenant tout ce qu'il faut pour le **projet final** ! 🛒✨ Avant de te lancer, la **partie C** t'apprend à prouver que tout fonctionne, avec des tests automatisés.

---

⬅️ [UX des états](../05-ux-etats/README.md) · ➡️ Partie C : [Pourquoi et quoi tester](../../C-tests/01-pourquoi-tester/README.md)
