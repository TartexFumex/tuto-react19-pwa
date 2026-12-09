import type { Quiz } from '../../types.ts'

const quiz: Quiz = [
  {
    question: 'Qu’appelle-t-on une « Action » en React 19 ?',
    choix: [
      'Un type de composant serveur',
      'Une fonction (souvent asynchrone) exécutée dans une transition, par exemple via <form action>',
      'Un évènement Redux',
    ],
    bonne: 1,
    explication: 'Les Actions gèrent pour toi l’état « en cours », les erreurs et l’ordre des envois.',
  },
  {
    question: 'Que reçoit la fonction passée à <form action={…}> ?',
    choix: ['Un évènement SubmitEvent', 'Un objet FormData avec les champs du formulaire', 'Rien'],
    bonne: 1,
    explication: 'On lit les champs avec formData.get("nom"). Chaque champ doit donc avoir un attribut name.',
  },
  {
    question: 'Que renvoie useActionState ?',
    code: 'const [a, b, c] = useActionState(fn, initial)',
    choix: [
      '[état, action à passer au formulaire, isPending]',
      '[isPending, état, erreur]',
      '[données, setDonnées, recharger]',
    ],
    bonne: 0,
    explication: 'L’état est le dernier résultat renvoyé par fn ; l’action se passe à <form action> ou à un bouton formAction.',
  },
  {
    question: 'Pourquoi ce bouton affiche-t-il toujours pending = false ?',
    code: 'function Formulaire() {\n  const { pending } = useFormStatus()\n  return (\n    <form action={envoyer}>\n      <button disabled={pending}>OK</button>\n    </form>\n  )\n}',
    choix: [
      'useFormStatus ne marche qu’avec useActionState',
      'useFormStatus doit être appelé dans un composant rendu À L’INTÉRIEUR du <form>',
      'Il faut importer useFormStatus depuis react',
    ],
    bonne: 1,
    explication: 'Il lit l’état du formulaire parent. Ici, Formulaire est le parent du <form>, pas un enfant.',
  },
  {
    question: 'Que devient une valeur ajoutée avec useOptimistic si la requête échoue ?',
    choix: [
      'Elle reste affichée pour toujours',
      'Elle disparaît à la fin de l’action : l’affichage revient à la vraie valeur',
      'React lève une erreur',
    ],
    bonne: 1,
    explication: 'La valeur optimiste n’existe que pendant l’action. C’est pour cela qu’on met à jour le vrai state en cas de succès.',
  },
  {
    question: 'Pourquoi ce code provoque-t-il une boucle ?',
    code: 'function Page() {\n  const user = use(fetch("/api/me").then(r => r.json()))\n  return <p>{user.nom}</p>\n}',
    choix: [
      'use() ne lit pas les promesses',
      'Une nouvelle promesse est créée à chaque rendu : le composant suspend sans fin',
      'Il manque un await',
    ],
    bonne: 1,
    explication: 'La promesse doit être créée hors du rendu (événement, loader, cache) ou mémorisée.',
  },
  {
    question: 'Quelle est la différence entre {visible && <Panneau />} et <Activity mode="hidden"> ?',
    choix: [
      'Aucune',
      'Activity cache le panneau en conservant son state ; le && le détruit',
      'Activity est plus lent',
    ],
    bonne: 1,
    explication: 'Activity garde l’arbre en mémoire (effets suspendus) : idéal pour des onglets.',
  },
  {
    question: 'En React 19, comment un composant fonction reçoit-il une ref ?',
    choix: ['Uniquement via forwardRef', 'Comme une prop normale nommée ref', 'C’est impossible'],
    bonne: 1,
    explication: 'forwardRef n’est plus nécessaire et sera déprécié à terme.',
  },
]

export default quiz
