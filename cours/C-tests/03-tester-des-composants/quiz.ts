import type { Quiz } from '../../types.ts'

const quiz: Quiz = [
  {
    question: 'Quelle requête Testing Library est recommandée en premier ?',
    choix: ["getByTestId('ajouter')", "getByRole('button', { name: 'Ajouter' })", "container.querySelector('.btn')"],
    bonne: 1,
    explication: 'Le rôle et le nom accessible correspondent à ce que perçoivent les utilisateurs, y compris au lecteur d’écran.',
  },
  {
    question: 'Comment vérifier qu’un message d’erreur n’est PAS affiché ?',
    choix: [
      "expect(screen.getByRole('alert')).not.toBeInTheDocument()",
      "expect(screen.queryByRole('alert')).not.toBeInTheDocument()",
      "expect(screen.findByRole('alert')).toBeNull()",
    ],
    bonne: 1,
    explication: 'getBy lève une erreur si rien n’est trouvé, avant même l’assertion. queryBy renvoie null : parfait pour une absence.',
  },
  {
    question: 'Pourquoi préférer user-event à fireEvent ?',
    choix: [
      'Il est plus rapide',
      'Il simule toute la séquence d’une vraie interaction (focus, pointeur, clavier) et respecte les éléments désactivés',
      'fireEvent n’existe plus',
    ],
    bonne: 1,
    explication: 'Un clic réel déclenche une série d’événements. user-event les reproduit, ce qui attrape plus de bugs.',
  },
  {
    question: 'Que manque-t-il dans ce test ?',
    code: "const user = userEvent.setup()\nrender(<Compteur />)\nuser.click(screen.getByRole('button'))\nexpect(screen.getByRole('status')).toHaveTextContent('1')",
    choix: ['Un await devant user.click', 'Un act() autour de render', 'Rien, il est correct'],
    bonne: 0,
    explication: 'Les méthodes de user-event sont asynchrones. Sans await, l’assertion s’exécute avant le clic.',
  },
  {
    question: 'getByRole("button", { name: "Supprimer" }) ne trouve pas ton bouton icône ✕. Quelle est la meilleure correction ?',
    choix: [
      'Utiliser getByTestId à la place',
      'Ajouter aria-label="Supprimer" au bouton',
      'Chercher le texte "✕"',
    ],
    bonne: 1,
    explication: 'Le bouton n’avait pas de nom accessible : le test révèle un vrai problème d’accessibilité. La correction profite aux deux.',
  },
  {
    question: 'Quel environnement de test permet d’utiliser document et les composants React dans Vitest ?',
    choix: ["environment: 'node'", "environment: 'jsdom'", 'Aucun, il faut un vrai navigateur'],
    bonne: 1,
    explication: 'jsdom simule le DOM en Node.js. Il ne fait pas de mise en page : pour ça, on passe au mode navigateur ou à Playwright.',
  },
]

export default quiz
