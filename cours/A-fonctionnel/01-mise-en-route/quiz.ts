import type { Quiz } from '../../types.ts'

const quiz: Quiz = [
  {
    question: 'Quelle phrase décrit le mieux React ?',
    choix: [
      'Un framework complet avec routeur, base de données et serveur',
      'Une bibliothèque pour construire des interfaces à partir de composants',
      'Un langage qui remplace JavaScript',
    ],
    bonne: 1,
    explication:
      "React se concentre sur l'interface. Le routage, les données ou le stockage viennent de son écosystème.",
  },
  {
    question: 'Quel outil utiliser aujourd’hui pour démarrer une application React côté client ?',
    choix: ['Create React App', 'Vite', 'Un fichier HTML avec un <script> React'],
    bonne: 1,
    explication: 'Create React App n’est plus maintenu. Vite est rapide et devenu le standard.',
  },
  {
    question: 'Que fait Vite des types TypeScript quand il compile ton code ?',
    choix: [
      'Il les vérifie et bloque le build en cas d’erreur',
      'Il les retire sans les vérifier ; la vérification se fait dans l’éditeur ou avec tsc',
      'Il les envoie au navigateur, qui les vérifie',
    ],
    bonne: 1,
    explication:
      'Vite retire simplement les types pour aller vite. Lance `tsc` (ou fais confiance à ton éditeur) pour la vérification.',
  },
  {
    question: 'Pourquoi un console.log placé dans un composant s’affiche-t-il deux fois en développement ?',
    choix: [
      'C’est un bug de React',
      '<StrictMode> rend volontairement certains composants deux fois pour détecter les effets de bord',
      'Vite charge chaque fichier deux fois',
    ],
    bonne: 1,
    explication: 'Ce double rendu n’a lieu qu’en développement, jamais en production.',
  },
  {
    question: 'Pourquoi le nom d’un composant doit-il commencer par une majuscule ?',
    code: '<avatar />  vs  <Avatar />',
    choix: [
      'C’est une simple convention de style',
      'En JSX, une balise en minuscule est un élément HTML ; une majuscule désigne un composant',
      'TypeScript l’exige',
    ],
    bonne: 1,
    explication: '<avatar /> crée un élément HTML <avatar> inconnu, alors que <Avatar /> appelle ta fonction.',
  },
]

export default quiz
