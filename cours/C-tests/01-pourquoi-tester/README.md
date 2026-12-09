# 01 · 🧭 Pourquoi et quoi tester

> 🎯 **Objectifs** : comprendre ce qu'apporte un test automatisé, connaître les familles de tests (unitaire, composant, bout en bout), écrire ton premier test avec **Vitest** et lire un résultat rouge sans paniquer.

Bienvenue dans la **partie tests** ! 🧪 Tu sais construire une appli React qui marche hors ligne et qui est agréable à utiliser. Comment être sûr qu'elle **marche encore** après la prochaine modification ? En cliquant partout à la main à chaque fois… ou en écrivant des **tests automatisés** qui le font pour toi en quelques secondes.

## Un test, c'est quoi ?

Un test est un petit programme qui **utilise ton code** et **vérifie le résultat** :

```ts
import { describe, it, expect } from 'vitest'
import { formaterPrix } from './prix'

describe('formaterPrix', () => {
  it('affiche les centimes avec deux chiffres', () => {
    expect(formaterPrix(250)).toBe('2,50 €')
  })
})
```

- `describe` regroupe des tests qui parlent de la même chose.
- `it` (ou `test`) décrit **un comportement**, en une phrase lisible : « il affiche les centimes avec deux chiffres ».
- `expect(valeur).toBe(attendu)` est une **assertion** : si elle est fausse, le test échoue et te dit pourquoi.

Un test vert ne prouve pas que ton code est parfait. Il prouve que **ce comportement-là** marche, et il continuera de le vérifier pour toujours, à chaque modification.

## Pourquoi c'est rentable

| Sans tests | Avec tests |
|---|---|
| « Je n'ose pas toucher à ce fichier » | Tu refactorises sereinement : si tu casses, tu le sais en 2 secondes |
| Les bugs sont découverts par les utilisateurs | Ils sont découverts sur ta machine, ou par la CI avant la mise en ligne |
| La doc dit une chose, le code en fait une autre | Les tests **sont** une doc qui ne ment pas : ils s'exécutent |
| Chaque bug corrigé peut revenir | Un bug corrigé + un test = un bug qui ne revient plus |

## Les familles de tests

On parle souvent de **pyramide** (ou de « trophée ») des tests :

```
        🎭  Bout en bout (E2E)     peu nombreux, lents, très réalistes
       ───────────────────────
      🧩  Composants / intégration  le gros du travail en React
     ─────────────────────────────
    🧮  Unitaires (logique pure)      nombreux, ultra-rapides
   ───────────────────────────────────
  🔍  Statique : TypeScript, ESLint     gratuit, en continu
```

| Famille | Outil dans ce cours | Ce qu'on vérifie | Module |
|---|---|---|---|
| Statique | `tsc` | les types, les fautes de frappe | déjà fait ! |
| Unitaire | **Vitest** | une fonction, un reducer, une fusion de données | [02](../02-tester-la-logique/README.md) |
| Composant | Vitest + **Testing Library** | un composant, comme un utilisateur le voit | [03](../03-tester-des-composants/README.md), [04](../04-asynchrone-et-react-19/README.md) |
| Intégration | Vitest + fake-indexeddb | plusieurs morceaux ensemble (base locale + synchro) | [05](../05-tester-l-offline-first/README.md) |
| Bout en bout | **Playwright** | l'appli complète dans un vrai navigateur | [06](../06-e2e-et-ci/README.md) |

> 💡 **La règle d'or** (Kent C. Dodds) : *« Plus tes tests ressemblent à la façon dont ton logiciel est utilisé, plus ils te donnent confiance. »* On teste le **comportement visible**, pas les détails d'implémentation.

## Quoi tester en priorité ?

Tu n'as pas besoin de tout tester. Commence par ce qui ferait le plus mal si ça cassait :

1. 🧠 **La logique métier** : calculs, règles, fusion de données. Facile à tester, gros bénéfice.
2. 🔁 **Les parcours clés** : « j'ajoute un article », « je passe hors ligne puis je reviens ».
3. 🐛 **Chaque bug corrigé** : écris d'abord le test qui le reproduit (rouge), puis corrige (vert).
4. ♿ **L'accessibilité** : en testant avec les rôles ARIA, tu la vérifies gratuitement.

Ce qu'on **évite** de tester : le code des librairies (React marche, promis), les détails internes (le nom d'un state, le nombre de rendus), le style pixel par pixel.

## Installer Vitest

**Vitest** est le lanceur de tests de l'écosystème Vite : même configuration, TypeScript et JSX sans réglage, mode « watch » instantané.

```bash
npm install -D vitest
```

```jsonc
// package.json
"scripts": {
  "test": "vitest run",     // une passe, pour la CI
  "test:watch": "vitest"    // relance les tests concernés à chaque sauvegarde
}
```

Vitest trouve tout seul les fichiers `*.test.ts` et `*.test.tsx`. On les range **à côté du code testé** : `prix.ts` et `prix.test.ts`.

> 🎮 **Dans ce playground**, les exemples de la partie C embarquent un mini-lanceur maison ([mini-vitest.tsx](../mini-vitest.tsx)) qui imite Vitest **dans le navigateur** : clique sur « ▶ Lancer les tests ». Le code des tests se copie tel quel dans un vrai projet, seul l'import change.

## Lire un test rouge

Quand un test échoue, Vitest affiche **ce qui était attendu** et **ce qui a été reçu** :

```
❌ formaterPrix › affiche les centimes avec deux chiffres
   expected '2,5 €' to be '2,50 €'
```

Trois questions à se poser, dans l'ordre :

1. **Le test est-il juste ?** Parfois c'est l'attente qui est fausse.
2. **Que dit la différence ?** Ici, il manque un zéro : un `toFixed(2)` oublié.
3. **Puis-je le reproduire en plus petit ?** Un test qui échoue est le meilleur point de départ pour déboguer.

## Structure d'un bon test : Arrange, Act, Assert

```ts
it('applique la remise de 20 %', () => {
  // Arrange : on prépare la situation
  const panier = creerPanier([{ prix: 1000 }])
  // Act : on fait UNE action
  const total = totalAvecRemise(panier, 'REACT19')
  // Assert : on vérifie le résultat
  expect(total).toBe(800)
})
```

Chaque test doit être **indépendant** : il prépare lui-même ce dont il a besoin et ne compte pas sur l'ordre d'exécution. `beforeEach` aide à repartir d'une situation propre avant chaque test (exemple [AnatomieDUnTest](exemples/AnatomieDUnTest.tsx)).

## À retenir

- Un test = utiliser le code + vérifier le résultat avec `expect`.
- On teste le **comportement visible**, du plus simple (fonctions) au plus réaliste (navigateur).
- Vitest : `vitest` pour développer, `vitest run` pour la CI.
- Rouge ? Lis attendu / reçu, puis demande-toi si c'est le test ou le code qui a tort.
- Un test par comportement, indépendant des autres : Arrange, Act, Assert.

---

⬅️ Partie B : [UX d'une PWA](../../B-design/06-ux-pwa/README.md) · ➡️ [Tester la logique](../02-tester-la-logique/README.md)
