import type { Quiz } from '../../types.ts'

const quiz: Quiz = [
  {
    question: 'Quel est le principal avantage des CSS Modules ?',
    choix: [
      'Ils sont plus rapides que le CSS normal',
      'Les noms de classes sont isolés par composant : aucune collision possible',
      'Ils remplacent JavaScript',
    ],
    bonne: 1,
    explication: 'Vite renomme les classes de chaque fichier .module.css de façon unique.',
  },
  {
    question: 'Que fait la classe Tailwind hover:bg-violet-500 ?',
    choix: [
      'Elle applique un fond violet en permanence',
      'Elle applique un fond violet uniquement au survol',
      'Elle anime le fond vers le violet au chargement',
    ],
    bonne: 1,
    explication: 'Les préfixes (hover:, focus-visible:, dark:, md:…) sont des variantes conditionnelles.',
  },
  {
    question: 'Pourquoi le style en ligne (style={{…}}) ne suffit-il pas pour tout ?',
    choix: [
      'Il est interdit en React',
      'Il ne gère ni :hover, ni les media queries, ni les pseudo-éléments',
      'Il ne fonctionne pas avec TypeScript',
    ],
    bonne: 1,
    explication: 'Il reste parfait pour une valeur vraiment dynamique (une position, une couleur choisie par l’utilisateur).',
  },
  {
    question: 'Qu’est-ce qu’un token sémantique ?',
    choix: [
      'Un jeton d’authentification',
      'Un nom qui décrit le rôle d’une valeur (fond, texte, accent, danger) plutôt que la valeur elle-même',
      'Une classe Tailwind',
    ],
    bonne: 1,
    explication: 'Les composants utilisent "accent", pas "#6d4aff" : on change la valeur à un seul endroit, par exemple pour le thème sombre.',
  },
  {
    question: 'À quoi sert clsx ?',
    code: "clsx('btn', actif && 'btn-actif', className)",
    choix: [
      'À compiler le CSS',
      'À assembler des classes conditionnelles en une seule chaîne, en ignorant les valeurs fausses',
      'À trier les classes Tailwind',
    ],
    bonne: 1,
    explication: 'Si actif est false et className undefined, on obtient simplement "btn".',
  },
  {
    question: 'Dans Tailwind 4, comment déclarer une couleur de marque utilisable en bg-marque ?',
    choix: [
      'Dans tailwind.config.js uniquement',
      'Dans le CSS avec @theme { --color-marque: … }',
      'Avec une prop color sur chaque composant',
    ],
    bonne: 1,
    explication: 'Tailwind 4 se configure en CSS. Le préfixe --color- génère bg-, text-, border-…',
  },
]

export default quiz
