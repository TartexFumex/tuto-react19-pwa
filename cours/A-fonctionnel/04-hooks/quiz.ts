import type { Quiz } from '../../types.ts'

const quiz: Quiz = [
  {
    question: 'Quand cet effet s’exécute-t-il ?',
    code: 'useEffect(() => {\n  console.log("coucou")\n}, [userId])',
    choix: ['Une seule fois', 'Après chaque rendu', 'Au montage, puis chaque fois que userId change'],
    bonne: 2,
    explication: 'Le tableau de dépendances liste les valeurs qui, lorsqu’elles changent, relancent l’effet.',
  },
  {
    question: 'À quoi sert la fonction renvoyée par un effet ?',
    choix: [
      'À renvoyer une valeur au composant',
      'À nettoyer (arrêter un minuteur, se désabonner, annuler une requête) avant la prochaine exécution et au démontage',
      'À rien, c’est facultatif et jamais appelé',
    ],
    bonne: 1,
    explication: 'Sans nettoyage, on accumule des minuteurs, des abonnements ou des requêtes obsolètes.',
  },
  {
    question: 'Quelle est la meilleure façon d’obtenir nomComplet ?',
    code: 'const [prenom, setPrenom] = useState("Ada")\nconst [nom, setNom] = useState("Lovelace")',
    choix: [
      'Un state nomComplet mis à jour dans un useEffect',
      'const nomComplet = `${prenom} ${nom}` directement pendant le rendu',
      'Un useRef',
    ],
    bonne: 1,
    explication: 'Une valeur dérivée se calcule pendant le rendu. Un effet ajouterait un rendu inutile et des bugs possibles.',
  },
  {
    question: 'Que se passe-t-il quand on modifie ref.current ?',
    choix: ['Le composant se re-rend', 'Rien de visible : la valeur est mémorisée sans nouveau rendu', 'Une erreur est levée'],
    bonne: 1,
    explication: 'C’est toute la différence avec le state : une ref est une boîte mutable silencieuse.',
  },
  {
    question: 'En React 19, comment fournit-on la valeur d’un contexte ?',
    choix: ['<MonContexte value={v}>', '<MonContexte.Consumer>', 'MonContexte.set(v)'],
    bonne: 0,
    explication: 'Le contexte s’utilise directement comme composant fournisseur. .Provider reste accepté mais n’est plus utile.',
  },
  {
    question: 'Pourquoi décrire les actions d’un reducer avec une union discriminée ?',
    code: "type Action =\n  | { type: 'ajouter'; produit: Produit }\n  | { type: 'vider' }",
    choix: [
      'C’est obligatoire pour useReducer',
      'TypeScript sait quelles propriétés existent selon le type, et vérifie qu’on gère tous les cas',
      'Cela rend le code plus rapide',
    ],
    bonne: 1,
    explication: 'Dans `case "ajouter"`, TypeScript sait que action.produit existe ; dans `case "vider"`, non.',
  },
  {
    question: 'Deux composants appellent useLocalStorage("cle", 0). Partagent-ils le même state React ?',
    choix: ['Oui, un hook personnalisé partage ses données', 'Non : chaque appel a son propre state ; seule la logique est partagée'],
    bonne: 1,
    explication: 'Pour partager des données, il faut remonter le state, utiliser un contexte ou un store.',
  },
]

export default quiz
