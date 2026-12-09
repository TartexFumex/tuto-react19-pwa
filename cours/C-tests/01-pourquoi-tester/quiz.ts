import type { Quiz } from '../../types.ts'

const quiz: Quiz = [
  {
    question: 'Que fait cette ligne ?',
    code: "expect(formaterPrix(250)).toBe('2,50 €')",
    choix: [
      'Elle affiche le prix dans la console',
      'Elle vérifie que le résultat vaut exactement "2,50 €", et fait échouer le test sinon',
      'Elle remplace formaterPrix par une valeur fixe',
    ],
    bonne: 1,
    explication: 'expect(…) suivi d’un « matcher » comme toBe est une assertion : si elle est fausse, le test passe au rouge avec attendu / reçu.',
  },
  {
    question: 'Quelle famille de tests est la plus rapide et la plus nombreuse ?',
    choix: ['Les tests de bout en bout', 'Les tests unitaires de logique pure', 'Les tests manuels'],
    bonne: 1,
    explication: 'Une fonction pure se teste en quelques millisecondes, sans navigateur ni DOM : c’est la base de la pyramide.',
  },
  {
    question: 'Selon la « règle d’or » de Testing Library, que faut-il tester en priorité ?',
    choix: [
      'Le nom des variables de state et le nombre de rendus',
      'Le comportement visible, comme un utilisateur s’en sert',
      'Le code de React lui-même',
    ],
    bonne: 1,
    explication: 'Un test lié aux détails internes casse à chaque refactoring sans trouver de vrai bug. Un test du comportement visible donne confiance.',
  },
  {
    question: 'Tu viens de corriger un bug. Quelle est la bonne pratique ?',
    choix: [
      'Fermer le ticket, le bug est corrigé',
      'Écrire un test qui reproduit le bug (rouge avant la correction, vert après)',
      'Ajouter un commentaire « ne pas toucher »',
    ],
    bonne: 1,
    explication: 'Ce test empêche le bug de revenir silencieusement lors d’une modification future.',
  },
  {
    question: 'Quelle commande utiliser dans une intégration continue ?',
    choix: ['vitest (mode watch)', 'vitest run', 'vite build'],
    bonne: 1,
    explication: 'vitest seul reste ouvert et surveille les fichiers. vitest run fait une passe et renvoie un code d’erreur si un test échoue.',
  },
  {
    question: 'Pourquoi utiliser beforeEach pour recréer les données de test ?',
    choix: [
      'Pour que chaque test parte d’une situation propre et ne dépende pas des autres',
      'Pour accélérer les tests',
      'Parce que Vitest l’exige',
    ],
    bonne: 0,
    explication: 'Des tests qui partagent un état deviennent dépendants de leur ordre : ils passent seuls et échouent ensemble (ou l’inverse).',
  },
]

export default quiz
