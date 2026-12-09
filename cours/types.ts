/** Une question de quiz. `bonne` est l'index de la bonne réponse dans `choix`. */
export interface QuestionQuiz {
  question: string
  /** Extrait de code optionnel affiché sous la question. */
  code?: string
  choix: string[]
  bonne: number
  /** Explication affichée après la réponse, qu'elle soit juste ou non. */
  explication: string
}

export type Quiz = QuestionQuiz[]
