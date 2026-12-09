import type { Quiz } from '../../types.ts'

const quiz: Quiz = [
  {
    question: 'Quel état d’écran est le plus souvent oublié dans les maquettes ?',
    choix: ['L’état idéal', 'Les états vide, erreur et chargement', 'Aucun'],
    bonne: 1,
    explication: 'Les utilisateurs les rencontrent pourtant tous, souvent dès la première visite (état vide).',
  },
  {
    question: 'Que doit contenir un bon état vide ?',
    choix: [
      'Le texte « Aucune donnée »',
      'Une explication sympathique et l’action pour commencer',
      'Rien, pour ne pas distraire',
    ],
    bonne: 1,
    explication: 'L’état vide est une invitation : c’est souvent le premier écran que voit un nouvel utilisateur.',
  },
  {
    question: 'Pourquoi attendre environ 300 ms avant d’afficher un spinner ?',
    choix: [
      'Pour économiser de la batterie',
      'Si la réponse arrive vite, l’utilisateur ne voit aucun clignotement',
      'Parce que le spinner met 300 ms à charger',
    ],
    bonne: 1,
    explication: 'Et une fois affiché, on le garde un minimum de temps pour la même raison.',
  },
  {
    question: 'Quel message d’erreur est le meilleur ?',
    choix: [
      '« Erreur 503 »',
      '« Vous avez fait une erreur »',
      '« Le serveur ne répond pas. Tes modifications sont gardées et seront envoyées plus tard. »',
    ],
    bonne: 2,
    explication: 'Il dit ce qui s’est passé, ce que ça implique, et rassure. Sans jargon ni reproche.',
  },
  {
    question: 'Pour supprimer un article d’une liste de courses, que préférer ?',
    choix: [
      'Une modale « Êtes-vous sûr ? »',
      'Supprimer tout de suite et proposer « Annuler » dans un toast',
      'Interdire la suppression',
    ],
    bonne: 1,
    explication: 'L’action est réversible : on évite une interruption et on garde le contrôle à l’utilisateur.',
  },
  {
    question: 'Qu’est-ce qu’on ne met jamais dans un toast ?',
    choix: [
      'Une confirmation « Enregistré ✓ »',
      'Une information indispensable ou une erreur qui demande une action complexe',
      'Un bouton Annuler',
    ],
    bonne: 1,
    explication: 'Un toast disparaît tout seul : l’utilisateur peut le manquer.',
  },
  {
    question: 'Pourquoi un squelette est-il souvent préférable à un spinner ?',
    choix: [
      'Il est plus rapide à charger',
      'Il a la forme du contenu à venir : la page paraît plus rapide et ne « saute » pas à l’arrivée des données',
      'Il est obligatoire en React 19',
    ],
    bonne: 1,
    explication: 'Il réduit aussi les décalages de mise en page (CLS).',
  },
]

export default quiz
