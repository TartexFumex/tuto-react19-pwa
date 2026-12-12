# 06 · 📱 UX of a PWA: mobile, installation, offline and updates

> 🎯 **Objectives**: design a **mobile-first** interface that feels good under the finger, offer **installation** at the right time, make the **offline** state and **sync** understandable, and polish the **update prompt**.

A PWA should feel like a **native app**. This module gathers the details that make that difference.

## Mobile-first

- **Design for a small screen first**, then enhance for larger ones (`sm:`, `md:` with Tailwind).
- **Touch targets of at least 44 × 44 px**, well spaced. A finger is less precise than a mouse.
- **Main actions at the bottom**, within thumb reach (tab bar, floating button).
- **No hover** on mobile: nothing important should depend on `:hover`.
- **Container queries** (`@container`) adapt a component to the **space it has**, not to the screen size: the same card can live in a narrow column or a wide page.

```tsx
<div className="@container">
  <article className="flex flex-col gap-2 @md:flex-row">…</article>   {/* in a row if the container ≥ 28rem */}
</div>
```

### Once installed

In `standalone` mode, there's no address bar or browser "back" button anymore. Remember to:

- add a **back button** in your interface if navigation is deep;
- handle the **safe areas** of notched phones: `padding-bottom: env(safe-area-inset-bottom)` (with `<meta name="viewport" content="…, viewport-fit=cover">`);
- adapt the style to installed mode: `@media (display-mode: standalone) { … }`;
- prevent the "bounce" that reloads the page: `overscroll-behavior-y: contain`;
- `user-select: none` on buttons, to avoid accidental selections on long press.

👉 Example: [CarteAdaptative](exemples/en/CarteAdaptative.tsx) (resize the container!)

## Offering installation

On Chrome, Edge and Android, the browser fires the **`beforeinstallprompt`** event when the PWA is installable. You can intercept it to show **your own button**, at the right time:

```ts
function useInstall() {
  const [event, setEvent] = useState<BeforeInstallPromptEvent | null>(null)

  useEffect(() => {
    const onPrompt = (e: Event) => {
      e.preventDefault()                        // prevent the automatic mini-infobar
      setEvent(e as BeforeInstallPromptEvent)
    }
    window.addEventListener('beforeinstallprompt', onPrompt)
    return () => window.removeEventListener('beforeinstallprompt', onPrompt)
  }, [])

  async function install() {
    if (!event) return
    await event.prompt()                        // shows the native dialog
    setEvent(null)
  }

  return { installable: event !== null, install }
}
```

- **The right time**: not in the first second! After a successful action ("Your first list is ready! Install the app to keep it handy?").
- **iOS/Safari** doesn't fire this event: installation goes through **Share → Add to Home Screen**. Show a small illustrated guide for these users.
- Don't offer installation if the app **is already installed**: `matchMedia('(display-mode: standalone)').matches`.

👉 Example: [BoutonInstallation](exemples/en/BoutonInstallation.tsx)

## Making offline understandable

In offline-first, being offline is **not an error**. The message should reassure, not alarm:

| ❌ | ✅ |
|---|---|
| red banner "No connection!" | discreet pill "Offline · your changes are kept" |
| disabling buttons | everything stays usable |
| nothing when the network returns | "Back online · syncing… ✓" for 2 seconds |

And show the **sync state**, without overdoing it: a small icon that says *up to date*, *n changes pending*, *syncing* or *failed, retrying soon*.

👉 Examples: [BanniereHorsLigne](exemples/en/BanniereHorsLigne.tsx), [IndicateurSynchro](exemples/en/IndicateurSynchro.tsx)

## The update prompt

Reminder from module A-08: a new service worker version **waits** until the user lets it activate. With `registerType: 'prompt'`, `useRegisterSW` gives you `needRefresh` and `updateServiceWorker()`. The UX:

- a **discreet card** (not a blocking modal): "✨ New version available" + **Update** + **Later**;
- never an **automatic** reload while the user is typing something;
- on first load, a "✅ Ready to work offline" toast is reassuring.

👉 Example: [InviteMiseAJour](exemples/en/InviteMiseAJour.tsx)

## "Native app" finishing touches

- `theme_color` and `background_color` consistent with your theme (splash screen on Android).
- Neat **maskable icons** and a readable **short name** under the icon.
- **Screen transitions** (View Transitions) rather than abrupt changes.
- **Haptic feedback** on Android: `navigator.vibrate?.(10)` when ticking an item (sparingly).
- **Shortcuts** (`shortcuts` in the manifest): a long press on the icon offers "New list".

## Key takeaways

- Mobile-first: 44 px targets, actions at the bottom, no reliance on hover, `@container`.
- Installation: intercept `beforeinstallprompt`, offer it **at the right time**, iOS-specific guide.
- Offline = normal state: reassure, block nothing, show sync discreetly.
- Updates: discreet card, never a forced reload.

You now have everything you need for the **final project**! 🛒✨ Before diving in, **part C** teaches you to prove that everything works, with automated tests.

---

⬅️ [UX of states](../05-ux-etats/README.en.md) · ➡️ Part C: [Why and what to test](../../C-tests/01-pourquoi-tester/README.en.md)
