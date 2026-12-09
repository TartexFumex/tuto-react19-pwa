# 02 · 🧮 Tester la logique

> 🎯 **Objectifs** : tester des fonctions pures et des reducers, maîtriser les matchers essentiels (`toBe`, `toEqual`, `toThrow`…), remplacer une dépendance par une **fonction simulée** (`vi.fn`), et maîtriser le temps avec l'injection ou les **faux minuteurs**.

## Sortir la logique des composants

Le code le plus facile à tester est une **fonction pure** : elle ne lit rien d'autre que ses paramètres et ne modifie rien d'autre que sa valeur de retour. Bonne nouvelle : React t'y pousse déjà.

- Un **reducer** (`useReducer`, module [A-04](../../A-fonctionnel/04-hooks/README.md)) est une fonction pure `(state, action) => nouveauState`.
- Les calculs (total, tri, filtrage, fusion) se sortent dans des fichiers `.ts` sans React.

```ts
// ✅ testable sans rendre de composant
export function totalPanier(lignes: Ligne[], codePromo: string | null) { … }
```

Plus tu ranges de logique dans ces fonctions, moins tu as de composants complexes à tester. C'est aussi un meilleur design.

## Les matchers à connaître

| Matcher | Pour… | Exemple |
|---|---|---|
| `toBe` | les valeurs simples (nombre, texte, booléen) et la **même référence** | `expect(total).toBe(450)` |
| `toEqual` | comparer **le contenu** d'objets et de tableaux | `expect(liste).toEqual(['a', 'b'])` |
| `toBeCloseTo` | les nombres à virgule (`0.1 + 0.2` !) | `expect(0.1 + 0.2).toBeCloseTo(0.3)` |
| `toContain` | un élément dans un tableau, un morceau de texte | `expect(noms).toContain('Pommes')` |
| `toHaveLength` | la taille | `expect(lignes).toHaveLength(2)` |
| `toThrow` | une erreur attendue | `expect(() => valider('')).toThrow('obligatoire')` |
| `.not` | l'inverse de tout matcher | `expect(nouveau).not.toBe(ancien)` |

> ⚠️ **`toBe` vs `toEqual`** : `expect({ a: 1 }).toBe({ a: 1 })` échoue ! Ce sont deux objets différents en mémoire. Pour comparer le contenu, utilise `toEqual`. À l'inverse, `not.toBe` est parfait pour vérifier qu'un reducer a bien créé un **nouvel** objet (immutabilité).

## Tester un reducer

```ts
it('incrémente la quantité si le produit est déjà là', () => {
  const avant = { lignes: [{ id: 'cafe', quantite: 1 }] }
  const apres = panierReducer(avant, { type: 'ajouter', produit: CAFE })

  expect(apres.lignes[0].quantite).toBe(2)
  expect(avant.lignes[0].quantite).toBe(1) // l'ancien state n'a pas bougé
  expect(apres).not.toBe(avant)            // nouvel objet => React verra le changement
})
```

Voir [TesterUnReducer](exemples/TesterUnReducer.tsx).

## Les tests en tableau

Quand la même règle s'applique à beaucoup d'entrées, on écrit **un tableau de cas** :

```ts
it.each([
  ['Pommes', 'fruits-legumes'],
  ['Yaourt nature', 'frais'],
  ['Baguette', 'boulangerie'],
])('range « %s » au rayon %s', (nom, rayon) => {
  expect(devinerRayon(nom)).toBe(rayon)
})
```

Ajouter un cas devient une ligne. Le playground n'a pas `it.each`, mais une simple boucle `for…of` autour de `it` fait la même chose (voir [TableDeCas](exemples/TableDeCas.tsx)).

## Simuler une dépendance avec `vi.fn()`

Ta fonction appelle quelque chose d'extérieur : une notification, une requête, `console`… Pour la tester, tu lui **passes une fausse version** que tu peux inspecter :

```ts
const notifier = vi.fn()          // une fonction qui enregistre ses appels

envoyerRappel(articles, { notifier })

expect(notifier).toHaveBeenCalledTimes(1)
expect(notifier).toHaveBeenCalledWith('Il reste 2 articles à acheter')
```

`vi.fn()` peut aussi **répondre** ce que tu veux : `.mockReturnValue(42)`, `.mockResolvedValue(données)` (promesse réussie), `.mockRejectedValue(new Error('réseau'))` (promesse en échec).

Pour espionner une fonction existante sans la remplacer : `const espion = vi.spyOn(console, 'warn')`, puis `espion.mockRestore()` pour la remettre en place.

> 💡 **Passer les dépendances en paramètre** (injection de dépendances) rend le code testable sans magie. `vi.mock('./api')` existe aussi dans Vitest pour remplacer un module entier, mais un paramètre est plus simple et plus lisible.

## Maîtriser le temps

`Date.now()`, `setTimeout`, `setInterval` rendent les tests lents ou aléatoires. Deux solutions :

**1. Injecter l'horloge** (le plus simple, utilisé dans [MocksEtEspions](exemples/MocksEtEspions.tsx)) :

```ts
function estPerime(article: Article, maintenant = Date.now()) { … }
expect(estPerime(yaourt, new Date('2026-12-25').getTime())).toBe(true)
```

**2. Les faux minuteurs de Vitest** quand le code utilise `setTimeout` en interne :

```ts
beforeEach(() => vi.useFakeTimers())
afterEach(() => vi.useRealTimers())

it('sauvegarde 500 ms après la dernière frappe', () => {
  const sauver = vi.fn()
  const debounce = creerDebounce(sauver, 500)
  debounce('a'); debounce('ab')
  vi.advanceTimersByTime(499)
  expect(sauver).not.toHaveBeenCalled()
  vi.advanceTimersByTime(1)
  expect(sauver).toHaveBeenCalledWith('ab')
})
```

`vi.setSystemTime(new Date('2026-12-25'))` fige aussi `Date.now()`. Le test dure 0 ms au lieu de 500.

## À retenir

- Sors la logique dans des fonctions pures : elles se testent en une ligne.
- `toBe` pour les valeurs et références, `toEqual` pour le contenu.
- Un tableau de cas pour une règle qui s'applique à beaucoup d'entrées.
- `vi.fn()` remplace une dépendance et enregistre ses appels.
- Le temps se contrôle : horloge injectée ou `vi.useFakeTimers()`.

---

⬅️ [Pourquoi et quoi tester](../01-pourquoi-tester/README.md) · ➡️ [Tester des composants](../03-tester-des-composants/README.md)
