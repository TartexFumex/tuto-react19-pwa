import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

// Un nom unique par test : les tests partagent le serveur de synchro.
const unique = (nom: string) => `${nom} ${Math.random().toString(36).slice(2, 6)}`

async function ajouter(page: Page, nom: string) {
  await page.getByRole('textbox', { name: "Nom de l'article" }).fill(nom)
  await page.getByRole('button', { name: 'Ajouter' }).click()
  await expect(page.getByRole('checkbox', { name: nom })).toBeVisible()
}

async function articlesDuServeur(page: Page): Promise<string[]> {
  const reponse = await page.request.get('/api/articles')
  const { articles } = (await reponse.json()) as { articles: Record<string, { nom: string; pris: number }> }
  return Object.values(articles).map((a) => `${a.nom}${a.pris ? ' ✓' : ''}`)
}

test.beforeEach(async ({ page }) => {
  await page.goto('/')
  // On attend que le service worker contrôle la page.
  await page.evaluate(() => navigator.serviceWorker.ready)
  // Au premier chargement, l'appli annonce qu'elle est prête hors ligne.
  // On ferme ce toast pour qu'il ne se superpose pas à ceux des tests.
  const pret = page.locator('[data-sonner-toast]').filter({ hasText: 'Prête à fonctionner hors ligne' })
  await pret.getByRole('button', { name: 'Fermer la notification' }).click()
  await expect(pret).toBeHidden()
})

test('ajoute, coche et synchronise un article', async ({ page }) => {
  const nom = unique('Pommes')
  await ajouter(page, nom)
  await page.getByRole('checkbox', { name: nom }).click()

  await expect(page.getByRole('heading', { name: /Dans le panier/ })).toBeVisible()
  await expect(page.getByRole('status').filter({ hasText: 'À jour' })).toBeVisible({ timeout: 10_000 })
  await expect.poll(() => articlesDuServeur(page)).toContain(`${nom} ✓`)
})

test('fonctionne hors ligne puis se resynchronise', async ({ page, context }) => {
  const nom = unique('Fraises')
  await context.setOffline(true)

  // Le service worker sert l'application même sans réseau
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Courses.' })).toBeVisible()
  await expect(page.getByText('Hors ligne · tes modifications sont gardées')).toBeVisible()

  await ajouter(page, nom)
  await expect(page.getByRole('status').filter({ hasText: 'en attente' })).toBeVisible()
  expect(await articlesDuServeur(page)).not.toContain(nom)

  // Retour du réseau : l'outbox part toute seule
  await context.setOffline(false)
  await expect(page.getByText('De retour en ligne')).toBeVisible()
  await expect(page.getByRole('status').filter({ hasText: 'À jour' })).toBeVisible({ timeout: 10_000 })
  await expect.poll(() => articlesDuServeur(page)).toContain(nom)
})

test('supprimer puis annuler', async ({ page }) => {
  const nom = unique('Chocolat')
  await ajouter(page, nom)
  await page.getByRole('button', { name: `Supprimer ${nom}` }).click()
  await expect(page.getByRole('checkbox', { name: nom })).toBeHidden()
  await page.getByRole('button', { name: 'Annuler' }).click()
  await expect(page.getByRole('checkbox', { name: nom })).toBeVisible()
})

test('navigue vers les réglages et change de thème', async ({ page }) => {
  await page.getByRole('link', { name: 'Réglages' }).click()
  await expect(page).toHaveURL(/\/reglages$/)
  await page.getByRole('radio', { name: '🌙 Sombre' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'sombre')
  // le choix survit au rechargement, sans flash
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'sombre')
})

test('ne contient pas d’erreur d’accessibilité grave', async ({ page }) => {
  await ajouter(page, unique('Lait'))
  // axe mesure les couleurs à l'instant T : on attend la fin des animations.
  await expect(page.getByRole('status').filter({ hasText: 'À jour' })).toBeVisible({ timeout: 10_000 })
  await expect(page.getByRole('status').filter({ hasText: 'Synchro…' })).toHaveCount(0)
  const resultat = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze()
  const graves = resultat.violations.filter((v) => v.impact === 'critical' || v.impact === 'serious')
  expect(graves.flatMap((v) => v.nodes.map((n) => `${v.id} : ${n.target.join(' ')} · ${n.failureSummary}`))).toEqual([])
})
