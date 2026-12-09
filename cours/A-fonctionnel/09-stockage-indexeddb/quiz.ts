import type { Quiz } from '../../types.ts'

const quiz: Quiz = [
  {
    question: 'Où stocker la liste des tâches d’une application offline-first ?',
    choix: ['localStorage', 'IndexedDB', 'Un cookie', 'Cache Storage'],
    bonne: 1,
    explication: 'IndexedDB est asynchrone, stocke des objets structurés, gère des index et est accessible depuis le service worker.',
  },
  {
    question: 'Pourquoi éviter localStorage pour de grosses données ?',
    choix: [
      'Il est chiffré et donc lent',
      'Il est synchrone (bloque le thread principal), limité à ~5 Mo, ne stocke que des chaînes et n’est pas accessible au service worker',
      'Il est effacé à chaque rechargement',
    ],
    bonne: 1,
    explication: 'Il reste parfait pour de petites préférences comme le thème.',
  },
  {
    question: 'Avec idb, que faut-il faire après avoir ajouté une note pour mettre l’affichage à jour ?',
    choix: ['Rien, c’est automatique', 'Relire la base et mettre à jour le state', 'Recharger la page'],
    bonne: 1,
    explication: 'idb n’est pas réactif. C’est l’un des grands avantages de Dexie et de useLiveQuery.',
  },
  {
    question: 'Que fait useLiveQuery de dexie-react-hooks ?',
    choix: [
      'Il interroge le serveur en temps réel',
      'Il relance la requête et re-rend le composant dès que les données concernées changent, même depuis un autre onglet',
      'Il met la base en cache dans localStorage',
    ],
    bonne: 1,
    explication: 'Pendant le tout premier chargement, il renvoie undefined.',
  },
  {
    question: 'Pourquoi stocker favori: 0 | 1 plutôt que favori: boolean ?',
    choix: ['Pour économiser de la place', 'Parce qu’IndexedDB ne sait pas indexer les booléens', 'Par convention'],
    bonne: 1,
    explication: 'Les clés d’index doivent être des nombres, chaînes, dates, tableaux ou binaires.',
  },
  {
    question: 'Pourquoi générer les identifiants côté client avec crypto.randomUUID() ?',
    choix: [
      'Parce que c’est plus joli',
      'Un objet créé hors ligne a ainsi son identifiant définitif, sans attendre le serveur',
      'Parce qu’IndexedDB ne gère pas l’auto-incrément',
    ],
    bonne: 1,
    explication: 'Avec un auto-incrément local, deux appareils pourraient créer deux objets différents avec le même identifiant.',
  },
  {
    question: 'Comment ajouter un nouvel index à une base Dexie déjà utilisée par des utilisateurs ?',
    choix: [
      'Modifier la ligne db.version(1).stores(...)',
      'Ajouter db.version(2).stores(...) en gardant la version 1',
      'Supprimer la base et la recréer',
    ],
    bonne: 1,
    explication: 'Dexie migre les bases existantes de version en version, avec .upgrade() si les données doivent être transformées.',
  },
]

export default quiz
