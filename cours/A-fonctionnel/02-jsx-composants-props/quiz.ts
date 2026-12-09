import type { Quiz } from '../../types.ts'

const quiz: Quiz = [
  {
    question: 'Comment écrit-on l’attribut HTML class en JSX ?',
    choix: ['class', 'className', 'cssClass', 'styleClass'],
    bonne: 1,
    explication: '`class` est un mot réservé de JavaScript, le JSX utilise donc `className`.',
  },
  {
    question: 'Que peut-on placer entre accolades { } dans du JSX ?',
    choix: [
      'N’importe quelle instruction, y compris if et for',
      'Uniquement des variables',
      'N’importe quelle expression JavaScript (variable, calcul, appel, ternaire…)',
    ],
    bonne: 2,
    explication: 'Seules les expressions (qui produisent une valeur) sont permises. Pour un if, calcule avant le return ou utilise un ternaire.',
  },
  {
    question: 'Que signifie le ? dans cette interface ?',
    code: 'interface Props {\n  titre: string\n  sousTitre?: string\n}',
    choix: [
      'sousTitre peut valoir null uniquement',
      'sousTitre est optionnelle : le parent peut ne pas la passer',
      'sousTitre est une prop privée',
    ],
    bonne: 1,
    explication: 'Une prop optionnelle vaut `undefined` si elle n’est pas fournie. On peut lui donner une valeur par défaut dans la déstructuration.',
  },
  {
    question: 'Qu’affiche ce code si notifications est un tableau vide ?',
    code: '{notifications.length && <Badge />}',
    choix: ['Rien', 'Le chiffre 0', 'Une erreur', 'Le badge'],
    bonne: 1,
    explication: '`0 && …` vaut 0, et React affiche les nombres. Écris plutôt `notifications.length > 0 && …`.',
  },
  {
    question: 'Quel est le meilleur choix de key pour une liste de produits venant d’une API ?',
    choix: ['L’index dans le tableau', 'Math.random()', 'L’identifiant du produit (produit.id)', 'Le nom du produit, même s’il peut être en double'],
    bonne: 2,
    explication: 'La key doit être unique et stable. Math.random() change à chaque rendu et l’index change quand on trie ou supprime.',
  },
  {
    question: 'Quel type TypeScript utiliser pour la prop children ?',
    choix: ['string', 'JSX.Element[]', 'ReactNode', 'any'],
    bonne: 2,
    explication: '`ReactNode` accepte tout ce que React sait afficher : texte, nombres, éléments, tableaux, null…',
  },
]

export default quiz
