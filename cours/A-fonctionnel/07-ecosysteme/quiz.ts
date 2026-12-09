import type { Quiz } from '../../types.ts'

const quiz: Quiz = [
  {
    question: 'À quoi sert le loader d’une route React Router ?',
    choix: [
      'À afficher un spinner',
      'À charger les données nécessaires avant d’afficher la page',
      'À précharger les images',
    ],
    bonne: 1,
    explication: 'Le composant lit ensuite ces données avec useLoaderData(). Pendant ce temps, useNavigation().state vaut "loading".',
  },
  {
    question: 'Quel composant affiche la page enfant à l’intérieur d’un layout ?',
    choix: ['<Children />', '<Outlet />', '<Slot />', '<RouterView />'],
    bonne: 1,
    explication: 'Le layout place <Outlet /> là où la route enfant correspondante doit apparaître.',
  },
  {
    question: 'Pourquoi écrire useStore((s) => s.panier) plutôt que useStore() avec Zustand ?',
    choix: [
      'C’est obligatoire',
      'Le composant ne se re-rend que si la partie sélectionnée change',
      'Pour que TypeScript fonctionne',
    ],
    bonne: 1,
    explication: 'Sans sélecteur, le composant s’abonne à tout le store et se re-rend à chaque modification.',
  },
  {
    question: 'Que fait queryClient.invalidateQueries({ queryKey: ["taches"] }) ?',
    choix: [
      'Supprime définitivement les tâches',
      'Marque les données en cache comme périmées et relance les requêtes actives correspondantes',
      'Annule la mutation en cours',
    ],
    bonne: 1,
    explication: 'C’est la façon classique de rafraîchir une liste après une mutation.',
  },
  {
    question: 'Dans une application offline-first, quelle est la source de vérité des données affichées ?',
    choix: ['Le serveur', 'La base locale (IndexedDB), synchronisée en arrière-plan', 'Le localStorage'],
    bonne: 1,
    explication: 'L’interface lit et écrit en local, instantanément, et une synchronisation s’occupe du serveur.',
  },
  {
    question: 'Par quoi commencer pour tester une application avec Vitest ?',
    choix: [
      'Les tests de bout en bout de toute l’application',
      'La logique pure (reducers, fonctions utilitaires), simple et rapide à tester',
      'Les styles CSS',
    ],
    bonne: 1,
    explication: 'Les fonctions pures se testent sans DOM, sans mock, en quelques millisecondes.',
  },
]

export default quiz
