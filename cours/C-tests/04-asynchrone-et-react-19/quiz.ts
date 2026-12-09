import type { Quiz } from '../../types.ts'

const quiz: Quiz = [
  {
    question: 'Le profil se charge avec un fetch. Quelle ligne vérifie correctement son affichage ?',
    choix: [
      "expect(screen.getByRole('heading')).toHaveTextContent('Ada')",
      "expect(await screen.findByRole('heading', { name: 'Ada' })).toBeInTheDocument()",
      "expect(screen.queryByRole('heading')).toBeNull()",
    ],
    bonne: 1,
    explication: 'findBy… renvoie une promesse et réessaie jusqu’à ce que l’élément apparaisse. getBy… cherche une seule fois, tout de suite.',
  },
  {
    question: 'Qu’est-ce qui ne doit jamais se trouver dans un waitFor ?',
    choix: ['Une assertion expect(…)', 'Une action comme await user.click(…)', 'Un vi.fn()'],
    bonne: 1,
    explication: 'waitFor rappelle sa fonction plusieurs fois : une action serait répétée. On y met une seule assertion.',
  },
  {
    question: 'Pourquoi éviter les vraies requêtes réseau dans les tests de composants ?',
    choix: [
      'Elles sont interdites par Vitest',
      'Elles sont lentes, instables et dépendent de données qui changent',
      'Elles ne fonctionnent pas avec React 19',
    ],
    bonne: 1,
    explication: 'On injecte une fausse fonction, on remplace fetch (vi.stubGlobal) ou on utilise MSW pour des réponses maîtrisées.',
  },
  {
    question: 'À quoi sert Promise.withResolvers() dans un test ?',
    choix: [
      'À créer une promesse qu’on résout quand on veut, pour inspecter l’état « en cours »',
      'À accélérer les promesses',
      'À attraper les erreurs non gérées',
    ],
    bonne: 0,
    explication: 'Tant que tu n’appelles pas resolve() ou reject(), le faux serveur « réfléchit » : tu peux vérifier le spinner ou la valeur optimiste.',
  },
  {
    question: 'Comment tester un composant qui utilise use(promesse) ?',
    choix: [
      'Le rendre seul, sans Suspense',
      'Le rendre dans un <Suspense fallback={…}>, puis attendre le contenu avec findBy…',
      'Ce n’est pas testable',
    ],
    bonne: 1,
    explication: 'use() suspend le composant : il lui faut un Suspense parent. La promesse doit être créée hors du rendu.',
  },
  {
    question: 'Quels sont les deux tests indispensables pour useOptimistic ?',
    choix: [
      'Le nombre de rendus et le nom du state',
      'La valeur optimiste pendant la requête, et le retour en arrière (avec message) après un échec',
      'Uniquement le cas où le serveur répond vite',
    ],
    bonne: 1,
    explication: 'L’intérêt de l’optimisme est l’affichage immédiat, et son risque est l’échec : les deux doivent être couverts.',
  },
]

export default quiz
