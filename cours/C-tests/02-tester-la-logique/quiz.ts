import type { Quiz } from '../../types.ts'

const quiz: Quiz = [
  {
    question: 'Pourquoi ce test échoue-t-il ?',
    code: 'expect({ nom: "Pain" }).toBe({ nom: "Pain" })',
    choix: [
      'Il ne devrait pas échouer',
      'toBe compare les références : ce sont deux objets différents. Il faut toEqual',
      'Les objets ne peuvent pas être testés',
    ],
    bonne: 1,
    explication: 'toBe utilise Object.is. Pour comparer le contenu d’objets ou de tableaux, utilise toEqual.',
  },
  {
    question: 'Comment vérifier qu’un reducer n’a pas muté l’ancien state ?',
    choix: [
      'expect(apres).toEqual(avant)',
      'expect(apres).not.toBe(avant), et vérifier que l’ancien state a gardé ses valeurs',
      'Ce n’est pas testable',
    ],
    bonne: 1,
    explication: 'Un nouvel objet (not.toBe) permet à React de détecter le changement. On vérifie aussi que l’ancien objet est intact.',
  },
  {
    question: 'Comment tester qu’une fonction lève une erreur ?',
    choix: ["expect(valider('')).toThrow()", "expect(() => valider('')).toThrow()", "expect(valider).toThrow('')"],
    bonne: 1,
    explication: 'Il faut passer une fonction que expect appellera lui-même. Sinon l’erreur est levée avant que expect ne puisse l’attraper.',
  },
  {
    question: 'À quoi sert vi.fn() ?',
    choix: [
      'À créer une fausse fonction qui enregistre ses appels et peut renvoyer ce qu’on veut',
      'À déclarer un test',
      'À mesurer la performance d’une fonction',
    ],
    bonne: 0,
    explication: 'On la passe à la place d’une vraie dépendance, puis on vérifie avec toHaveBeenCalledWith(…).',
  },
  {
    question: 'Ton code utilise setTimeout(sauver, 500). Comment le tester sans attendre 500 ms ?',
    choix: ['Augmenter le délai maximal du test', 'vi.useFakeTimers() puis vi.advanceTimersByTime(500)', 'Supprimer le setTimeout'],
    bonne: 1,
    explication: 'Les faux minuteurs avancent le temps à la demande : le test est instantané et déterministe.',
  },
  {
    question: 'Quel est l’avantage d’un tableau de cas (it.each) ?',
    choix: [
      'Les tests sont plus rapides',
      'Ajouter un cas devient une ligne, et chaque cas apparaît comme un test séparé dans le rapport',
      'Il n’y a plus besoin d’assertions',
    ],
    bonne: 1,
    explication: 'Idéal pour une règle appliquée à beaucoup d’entrées : la table se lit comme une spécification.',
  },
]

export default quiz
