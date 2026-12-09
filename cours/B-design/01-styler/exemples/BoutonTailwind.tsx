import clsx from 'clsx'
import { useState, type ComponentProps } from 'react'

const VARIANTES = {
  principal: 'bg-violet-600 text-white hover:bg-violet-500 shadow-lg shadow-violet-600/30',
  secondaire: 'bg-violet-100 text-violet-800 hover:bg-violet-200 dark:bg-violet-900/40 dark:text-violet-200',
  fantome: 'bg-transparent text-violet-600 ring-2 ring-inset ring-violet-600 hover:bg-violet-600/10',
  danger: 'bg-rose-600 text-white hover:bg-rose-500 shadow-lg shadow-rose-600/30',
} as const

const TAILLES = {
  sm: 'px-3 py-1 text-sm',
  md: 'px-5 py-2',
  lg: 'px-7 py-3 text-lg',
} as const

interface BoutonProps extends ComponentProps<'button'> {
  variante?: keyof typeof VARIANTES
  taille?: keyof typeof TAILLES
  chargement?: boolean
}

function Bouton({ variante = 'principal', taille = 'md', chargement, className, children, ...props }: BoutonProps) {
  return (
    <button
      className={clsx(
        'inline-flex items-center gap-2 rounded-full font-semibold transition duration-200',
        'hover:-translate-y-0.5 active:translate-y-0 active:scale-95',
        'focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-amber-400',
        'disabled:pointer-events-none disabled:opacity-50',
        VARIANTES[variante],
        TAILLES[taille],
        className,
      )}
      disabled={chargement || props.disabled}
      {...props}
    >
      {chargement && <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />}
      {children}
    </button>
  )
}

export default function BoutonTailwind() {
  const [chargement, setChargement] = useState(false)
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        {(Object.keys(VARIANTES) as (keyof typeof VARIANTES)[]).map((v) => (
          <Bouton key={v} variante={v}>
            {v}
          </Bouton>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Bouton taille="sm">Petit</Bouton>
        <Bouton taille="md">Moyen</Bouton>
        <Bouton taille="lg">Grand</Bouton>
        <Bouton
          variante="secondaire"
          chargement={chargement}
          onClick={() => {
            setChargement(true)
            setTimeout(() => setChargement(false), 1500)
          }}
        >
          {chargement ? 'Envoi…' : 'Cliquer pour charger'}
        </Bouton>
      </div>
    </div>
  )
}

// 🧪 Défis
// 1. Ajoute une variante "succes" en vert (emerald).
// 2. Passe className="w-full" à un bouton : il prend toute la largeur. C'est l'intérêt du dernier argument de clsx.
// 3. Ajoute une prop `icone?: React.ReactNode` affichée avant le texte.
