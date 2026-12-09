import type { Quiz } from '../../types.ts'

const quiz: Quiz = [
  {
    question: 'Quelle est la façon la plus simple de rendre une application « thémable » ?',
    choix: [
      'Dupliquer chaque composant en version claire et sombre',
      'Utiliser des variables CSS sémantiques et changer leurs valeurs selon un attribut data-theme',
      'Recharger la page avec une autre feuille de style',
    ],
    bonne: 1,
    explication: 'Les composants ne changent pas : seules les valeurs des tokens changent.',
  },
  {
    question: 'Quels choix proposer à l’utilisateur ?',
    choix: ['Clair uniquement', 'Clair ou sombre', 'Clair, sombre, et « système » par défaut'],
    bonne: 2,
    explication: 'Beaucoup d’utilisateurs règlent leur appareil une fois pour toutes ; « système » respecte ce choix.',
  },
  {
    question: 'Pourquoi un flash blanc apparaît-il si on applique le thème dans un useEffect ?',
    choix: [
      'Parce que useEffect est lent',
      'Parce que le HTML est affiché avant que React ne s’exécute ; il faut un script bloquant dans <head>',
      'Parce que localStorage est vide',
    ],
    bonne: 1,
    explication: 'Le script inline pose data-theme avant le premier affichage.',
  },
  {
    question: 'À quoi sert la propriété CSS color-scheme: dark ?',
    choix: [
      'À inverser toutes les couleurs',
      'À indiquer au navigateur d’afficher ses éléments natifs (champs, barres de défilement) en version sombre',
      'À activer le mode sombre de l’OS',
    ],
    bonne: 1,
    explication: 'Sans elle, tu peux te retrouver avec des champs blancs dans une page sombre.',
  },
  {
    question: 'Quel est le rapport de contraste minimal recommandé (WCAG AA) pour du texte courant ?',
    choix: ['2:1', '3:1', '4,5:1', '10:1'],
    bonne: 2,
    explication: '3:1 suffit pour du gros texte ou des éléments graphiques ; 4,5:1 pour le texte normal.',
  },
  {
    question: 'Pourquoi appeler flushSync dans document.startViewTransition(() => …) ?',
    choix: [
      'Pour annuler la transition',
      'Pour que React mette à jour le DOM immédiatement, afin que le navigateur capture le nouvel état',
      'Pour vider le localStorage',
    ],
    bonne: 1,
    explication: 'Sinon React regrouperait la mise à jour plus tard, après la capture. (Le composant <ViewTransition> de React évite ce détail, voir module B-04.)',
  },
]

export default quiz
