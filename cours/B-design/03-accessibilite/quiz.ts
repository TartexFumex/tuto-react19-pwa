import type { Quiz } from '../../types.ts'

const quiz: Quiz = [
  {
    question: 'Pourquoi <div onClick={…}> est-il un mauvais bouton ?',
    choix: [
      'Il est plus lent',
      'Il n’est ni focalisable au clavier, ni activable avec Entrée/Espace, ni annoncé comme bouton',
      'React ne gère pas onClick sur un div',
    ],
    bonne: 1,
    explication: '<button> offre tout cela gratuitement. La première règle : le bon élément HTML.',
  },
  {
    question: 'Un placeholder peut-il remplacer un <label> ?',
    choix: ['Oui', 'Non : il disparaît à la saisie, a souvent un contraste faible et n’est pas toujours lu comme un libellé'],
    bonne: 1,
    explication: 'Garde un vrai <label>, et un placeholder seulement pour un exemple de format.',
  },
  {
    question: 'Pourquoi préférer :focus-visible à :focus pour l’anneau de focus ?',
    choix: [
      'C’est plus joli',
      ':focus-visible affiche l’anneau pour la navigation au clavier, mais pas après un simple clic de souris',
      ':focus ne fonctionne pas sur les boutons',
    ],
    bonne: 1,
    explication: 'Plus de raison de supprimer l’outline : les utilisateurs du clavier en ont besoin.',
  },
  {
    question: 'Un bouton ne contient qu’une icône 🗑️. Comment lui donner un nom accessible ?',
    choix: ['title="poubelle"', 'aria-label="Supprimer l’article"', 'role="icon"'],
    bonne: 1,
    explication: 'Le lecteur d’écran annoncera « Supprimer l’article, bouton ».',
  },
  {
    question: 'À quoi sert aria-live="polite" ?',
    choix: [
      'À rendre un élément poli',
      'À faire annoncer les changements de contenu d’une zone par les lecteurs d’écran, sans déplacer le focus',
      'À mettre à jour l’élément en temps réel',
    ],
    bonne: 1,
    explication: 'Idéal pour « Article ajouté », « 3 résultats », « Synchronisé ».',
  },
  {
    question: 'Que doit faire une modale accessible ?',
    choix: [
      'S’afficher au-dessus du contenu, c’est tout',
      'Recevoir le focus, le garder, se fermer avec Échap et rendre le focus au bouton d’origine',
      'Bloquer le défilement uniquement',
    ],
    bonne: 1,
    explication: 'C’est pour cela qu’on utilise une primitive comme Radix Dialog, ou l’élément natif <dialog>.',
  },
  {
    question: 'Quel hook React génère des identifiants uniques pour relier un label et son champ ?',
    choix: ['useRef', 'useId', 'useMemo', 'crypto.randomUUID'],
    bonne: 1,
    explication: 'useId est stable entre les rendus et compatible avec le rendu serveur.',
  },
]

export default quiz
