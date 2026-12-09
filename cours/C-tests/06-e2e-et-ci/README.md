# 06 · 🎭 Bout en bout et intégration continue

> 🎯 **Objectifs** : écrire des tests **de bout en bout** (E2E) avec **Playwright** dans un vrai navigateur, tester le **vrai hors ligne** et le **mobile**, vérifier l'**accessibilité** automatiquement avec axe, puis faire tourner tous les tests dans **GitHub Actions** avant chaque mise en ligne.

Les tests des modules précédents tournent dans jsdom : rapides, mais sans moteur de rendu, sans service worker, sans vrai réseau. Un test **E2E** construit l'application, la sert, ouvre **un vrai Chrome** et clique comme un humain. C'est le test le plus lent… et le plus proche de la réalité.

## Installer et configurer Playwright

```bash
npm install -D @playwright/test
npx playwright install chromium   # ou channel: 'chrome' pour utiliser le Chrome déjà installé
```

La configuration du projet final ([playwright.config.ts](../../../projet-final/playwright.config.ts)) :

```ts
export default defineConfig({
  testDir: 'e2e',
  use: { baseURL: 'http://localhost:4173', channel: 'chrome', trace: 'retain-on-failure' },
  projects: [
    { name: 'ordinateur', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },   // écran, tactile, user agent
  ],
  webServer: {
    // le build de PRODUCTION : c'est lui qui a le vrai service worker
    command: 'npm run build && npm run preview -- --port 4173 --strictPort',
    url: 'http://localhost:4173',
    reuseExistingServer: !process.env.CI,
  },
})
```

Playwright démarre le serveur tout seul, lance chaque test dans un **contexte neuf** (cookies, stockage et service worker vides), et chaque test tourne sur les deux projets : ordinateur **et** mobile.

## Écrire un test E2E

```ts
import { expect, test } from '@playwright/test'

test('ajoute un article', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('textbox', { name: "Nom de l'article" }).fill('Pommes')
  await page.getByRole('button', { name: 'Ajouter' }).click()
  await expect(page.getByRole('checkbox', { name: 'Pommes' })).toBeVisible()
})
```

Tu reconnais les requêtes de Testing Library : **`getByRole` d'abord**, pour les mêmes raisons (module [03](../03-tester-des-composants/README.md)).

> ⏱️ **L'attente automatique** : `click()` attend que l'élément soit visible, stable et activé. `await expect(…).toBeVisible()` **réessaie** jusqu'à 5 s. Tu n'écris donc jamais de `waitForTimeout(2000)` : c'est lent quand l'appli est rapide, et ça échoue quand elle est lente.

L'exemple [ScenarioPlaywright](exemples/ScenarioPlaywright.tsx) déroule un tel scénario pas à pas sur une mini-appli.

## Tester le vrai hors ligne

C'est ici que l'offline-first se prouve : service worker, cache, IndexedDB et outbox, ensemble, dans un vrai navigateur.

```ts
test('fonctionne hors ligne puis se resynchronise', async ({ page, context }) => {
  await page.goto('/')
  await page.evaluate(() => navigator.serviceWorker.ready)   // le SW contrôle la page

  await context.setOffline(true)
  await page.reload()                                         // servi par le service worker !
  await expect(page.getByText('Hors ligne')).toBeVisible()

  await ajouter(page, 'Fraises')
  await expect(page.getByRole('status').filter({ hasText: 'en attente' })).toBeVisible()

  await context.setOffline(false)                             // le réseau revient
  await expect(page.getByRole('status').filter({ hasText: 'À jour' })).toBeVisible({ timeout: 10_000 })
  await expect.poll(() => articlesDuServeur(page)).toContain('Fraises')  // vérifié côté serveur
})
```

`expect.poll` réessaie une fonction asynchrone (ici une requête à l'API) jusqu'à ce que l'assertion passe. Le fichier complet : [courses.spec.ts](../../../projet-final/e2e/courses.spec.ts).

## L'accessibilité automatique avec axe

```ts
import AxeBuilder from '@axe-core/playwright'

test('pas d’erreur d’accessibilité grave', async ({ page }) => {
  await page.goto('/')
  const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze()
  expect(violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')).toEqual([])
})
```

axe détecte automatiquement une bonne partie des problèmes : contrastes, champs sans label, rôles ARIA invalides… Il ne remplace pas un test au clavier et au lecteur d'écran (module [B-03](../../B-design/03-accessibilite/README.md)), mais il empêche les régressions.

## 🐛 Histoire vraie : trois bugs trouvés en écrivant ces tests

En ajoutant les tests E2E au projet final, trois tests sont passés au rouge… et c'étaient de **vrais bugs**, invisibles sur un écran d'ordinateur :

1. **La page débordait sur mobile.** Le test « supprimer puis annuler » échouait sur le projet `mobile` : le bouton « Annuler » du toast était **hors de l'écran**. La cause : un `<fieldset>` (les rayons qui défilent) a par défaut une largeur minimale égale à son contenu. Toute la page faisait 722 px de large sur un écran de 412 px ! Correction : `min-w-0`, puis `relative` pour garder les boutons radio masqués à l'intérieur.
2. **Le toast « Prête hors ligne » gênait les autres.** Deux toasts empilés bougeaient sous le doigt, d'où l'erreur « element is not stable ». Le test ferme maintenant ce toast, comme le ferait un utilisateur.
3. **Contraste insuffisant.** axe a mesuré 4,25:1 sur le toast vert et 4,39:1 sur la pastille « À jour », pour un minimum de 4,5:1. Les couleurs ont été foncées d'un cran.

Aucun de ces bugs n'aurait été vu dans jsdom. C'est tout l'intérêt de la pyramide : **beaucoup** de tests rapides, et **quelques** tests réalistes.

## Déboguer un test E2E

| Commande | Pour… |
|---|---|
| `npx playwright test --ui` | une interface pour lancer, filtrer et rejouer les tests pas à pas |
| `npx playwright test --headed` | voir le navigateur pendant le test |
| `npx playwright show-trace trace.zip` | rejouer un échec : DOM, réseau et console à chaque étape (voyage dans le temps) |
| `npx playwright codegen localhost:5173` | enregistrer tes clics et générer le code du test |
| `npx playwright test -g "hors ligne" --project=mobile` | ne lancer qu'un test, sur un projet |

> 💡 Les tests E2E du projet partagent un serveur de synchro : chaque test utilise des **noms uniques** (`Pommes x7k2`) pour ne pas voir les données des autres.

## L'intégration continue avec GitHub Actions

Une **CI** (intégration continue) lance automatiquement tous les tests à chaque `push` et sur chaque pull request. Le workflow du dépôt ([ci-et-pages.yml](../../../.github/workflows/ci-et-pages.yml)) :

```yaml
on:
  push: { branches: [main] }
  pull_request:

jobs:
  verifier:                       # 1. toujours : types, tests, E2E
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7.0.1
      - uses: actions/setup-node@v7.1.0
        with: { node-version: 24, cache: npm }
      - run: npm ci
      - run: npm run typecheck
      - run: npm test
      - run: npm run test:e2e

  construire-pages:               # 2. seulement sur main, et seulement si 1. est vert
    needs: verifier
    if: github.ref == 'refs/heads/main'
    # … npm run pages, puis upload-pages-artifact

  deployer:                       # 3. publication sur GitHub Pages
    needs: construire-pages
    permissions: { pages: write, id-token: write }
    # … actions/deploy-pages
```

- **`needs`** enchaîne les jobs : si un test échoue, rien n'est publié.
- Sur une **pull request**, seules les vérifications tournent, et leur résultat s'affiche directement dans la PR.
- En CI, Playwright **réessaie une fois** un test raté (`retries: 1`) et garde le **rapport HTML** en artefact pour comprendre l'échec.

Joue avec le simulateur [PipelineCI](exemples/PipelineCI.tsx) : casse une étape et regarde ce qui est (ou n'est pas) publié.

> 🚦 Active la **protection de branche** sur `main` (Settings › Branches) avec « Require status checks to pass » : il devient impossible de fusionner une PR rouge.

## Pour aller plus loin

- **Vitest browser mode** (`@vitest/browser` + Playwright) : les tests de composants des modules 03 à 05, mais dans un vrai Chrome. C'est un bon intermédiaire entre jsdom et l'E2E.
- **Tests visuels** : `await expect(page).toHaveScreenshot()` compare des captures d'écran pixel par pixel.
- **Lighthouse CI** : vérifie le score PWA et la performance à chaque PR.

## À retenir

- E2E = l'appli construite, servie et pilotée dans un vrai navigateur : le seul moyen de tester le service worker et le vrai hors ligne.
- `getByRole` et les assertions qui **attendent** (`await expect(…).toBeVisible()`), jamais de pause fixe.
- `context.setOffline(true)` + `page.reload()` prouvent que l'appli démarre sans réseau.
- Plusieurs `projects` (ordinateur, mobile) : certains bugs n'existent que sur petit écran.
- axe vérifie l'accessibilité à chaque exécution.
- La CI lance tout à chaque push ; le déploiement dépend (`needs`) des tests.

Bravo, tu as terminé le cours ! 🎉 Tu sais construire une appli React 19 offline-first, la rendre belle et agréable, **et prouver qu'elle marche**. Le [projet final](../../../projet-final/README.md) t'attend pour mettre tout ça en pratique.

---

⬅️ [Tester l'offline-first](../05-tester-l-offline-first/README.md)
