/*
  🧪 mini-vitest : un tout petit lanceur de tests qui tourne DANS le navigateur.

  Il reproduit l'API de Vitest (describe, it, expect, vi.fn, beforeEach…)
  pour que les exemples de la partie C se lancent d'un clic dans le playground.
  Le code de test que tu écris ici se copie tel quel dans un fichier
  `*.test.ts(x)` d'un vrai projet : il suffit de changer l'import en
    import { describe, it, expect, vi } from 'vitest'
    import { render, screen } from '@testing-library/react'

  Tu n'as pas besoin de lire ce fichier pour suivre le cours, mais c'est un
  bon exercice : un lanceur de tests, ce n'est « que » des fonctions
  rangées dans des tableaux, puis exécutées une par une dans un try/catch.
*/
import { useState, type ReactNode } from 'react'
import { act, render as renderRTL, waitFor, within, type RenderResult } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

export { act, userEvent, waitFor, within }

// ---------------------------------------------------------------------------
// 1. Déclarer les tests : describe / it / beforeEach / afterEach
// ---------------------------------------------------------------------------

type FonctionTest = () => void | Promise<void>

interface Bloc {
  nom: string
  avant: FonctionTest[]
  apres: FonctionTest[]
}

interface TestDeclare {
  chemin: string[] // noms des describe englobants
  nom: string
  fn: FonctionTest
  blocs: Bloc[] // pour retrouver les beforeEach / afterEach
}

let enCours: { tests: TestDeclare[]; pile: Bloc[] } | null = null

function collecteur() {
  if (!enCours) throw new Error('describe/it/beforeEach doivent être appelés dans la fonction passée à <LanceurDeTests tests={…} />')
  return enCours
}

export function describe(nom: string, fn: () => void) {
  const c = collecteur()
  c.pile.push({ nom, avant: [], apres: [] })
  fn()
  c.pile.pop()
}

export function it(nom: string, fn: FonctionTest) {
  const c = collecteur()
  c.tests.push({ chemin: c.pile.map((b) => b.nom), nom, fn, blocs: [...c.pile] })
}
export const test = it

export function beforeEach(fn: FonctionTest) {
  const c = collecteur()
  if (c.pile.length === 0) c.pile.push({ nom: '', avant: [], apres: [] })
  c.pile.at(-1)!.avant.push(fn)
}

export function afterEach(fn: FonctionTest) {
  const c = collecteur()
  if (c.pile.length === 0) c.pile.push({ nom: '', avant: [], apres: [] })
  c.pile.at(-1)!.apres.push(fn)
}

function declarer(tests: () => void) {
  enCours = { tests: [], pile: [{ nom: '', avant: [], apres: [] }] }
  try {
    tests()
    return enCours.tests
  } finally {
    enCours = null
  }
}

// ---------------------------------------------------------------------------
// 2. Les fonctions simulées : vi.fn() et vi.spyOn()
// ---------------------------------------------------------------------------

type Quelconque = (...args: never[]) => unknown

export interface Mock<F extends Quelconque = (...args: any[]) => any> {
  (...args: Parameters<F>): ReturnType<F>
  mock: { calls: Parameters<F>[]; results: { type: 'return' | 'throw'; value: unknown }[] }
  mockImplementation(impl: F): Mock<F>
  mockReturnValue(valeur: ReturnType<F>): Mock<F>
  mockResolvedValue(valeur: Awaited<ReturnType<F>>): Mock<F>
  mockRejectedValue(erreur: unknown): Mock<F>
  mockClear(): Mock<F>
  mockRestore(): void
}

const MARQUE_MOCK = Symbol('mock')

function fn<F extends Quelconque = (...args: any[]) => any>(implementation?: F): Mock<F> {
  let impl: Quelconque | undefined = implementation
  const simule = ((...args: Parameters<F>) => {
    simule.mock.calls.push(args)
    try {
      const valeur = impl?.(...(args as never[]))
      simule.mock.results.push({ type: 'return', value: valeur })
      return valeur
    } catch (erreur) {
      simule.mock.results.push({ type: 'throw', value: erreur })
      throw erreur
    }
  }) as Mock<F>
  Object.assign(simule, { [MARQUE_MOCK]: true })
  simule.mock = { calls: [], results: [] }
  simule.mockImplementation = (f) => ((impl = f), simule)
  simule.mockReturnValue = (v) => ((impl = () => v), simule)
  simule.mockResolvedValue = (v) => ((impl = () => Promise.resolve(v)), simule)
  simule.mockRejectedValue = (e) => ((impl = () => Promise.reject(e)), simule)
  simule.mockClear = () => ((simule.mock = { calls: [], results: [] }), simule)
  simule.mockRestore = () => {}
  return simule
}

function spyOn<T extends object, K extends keyof T>(objet: T, methode: K) {
  const original = objet[methode] as Quelconque
  const espion = fn((...args: never[]) => original.apply(objet, args))
  espion.mockRestore = () => {
    objet[methode] = original as T[K]
  }
  objet[methode] = espion as T[K]
  return espion
}

export const vi = { fn, spyOn }

// ---------------------------------------------------------------------------
// 3. Les assertions : expect(valeur).toBe(…)
// ---------------------------------------------------------------------------

export class EchecAssertion extends Error {}

// Langue des messages d'erreur : fixée par <LanceurDeTests langue="en" /> le temps d'une exécution.
let langueMessages: 'fr' | 'en' = 'fr'
const m = (fr: string, en: string) => (langueMessages === 'en' ? en : fr)

function formater(v: unknown): string {
  if (v instanceof Element) {
    const texte = v.textContent?.trim().slice(0, 40)
    return `<${v.tagName.toLowerCase()}>${texte ? m(` « ${texte} »`, ` "${texte}"`) : ''}`
  }
  if (typeof v === 'string') return JSON.stringify(v)
  if (typeof v === 'function') return MARQUE_MOCK in v ? 'vi.fn()' : m('une fonction', 'a function')
  if (v === undefined) return 'undefined'
  if (v instanceof Error) return `Error(${JSON.stringify(v.message)})`
  try {
    return JSON.stringify(v)
  } catch {
    return String(v)
  }
}

function egalProfond(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true
  if (a instanceof Date && b instanceof Date) return a.getTime() === b.getTime()
  if (typeof a !== 'object' || typeof b !== 'object' || a === null || b === null) return false
  if (Array.isArray(a) !== Array.isArray(b)) return false
  const ka = Object.keys(a).filter((k) => (a as Record<string, unknown>)[k] !== undefined)
  const kb = Object.keys(b).filter((k) => (b as Record<string, unknown>)[k] !== undefined)
  if (ka.length !== kb.length) return false
  return ka.every((k) => egalProfond((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k]))
}

function estMock(v: unknown): v is Mock {
  return typeof v === 'function' && MARQUE_MOCK in v
}

function estElement(v: unknown): v is HTMLElement {
  if (!(v instanceof Element)) throw new EchecAssertion(m(`attendu un élément du DOM, reçu ${formater(v)}`, `expected a DOM element, received ${formater(v)}`))
  return true
}

function exigerMock(v: unknown, matcher: string): asserts v is Mock {
  if (!estMock(v)) throw new EchecAssertion(m(`${matcher} attend un vi.fn()`, `${matcher} expects a vi.fn()`))
}

/** Un « matcher » renvoie [réussi ?, message si réussi alors qu'on attendait un échec (.not), message d'échec] */
type Verdict = [boolean, string, string]

function matchers(recu: unknown) {
  const r = () => formater(recu)
  return {
    toBe: (attendu: unknown): Verdict => [
      Object.is(recu, attendu),
      m(`attendu autre chose que ${formater(attendu)}`, `expected something other than ${formater(attendu)}`),
      m(`attendu ${formater(attendu)}, reçu ${r()}`, `expected ${formater(attendu)}, received ${r()}`),
    ],
    toEqual: (attendu: unknown): Verdict => [
      egalProfond(recu, attendu),
      m(`attendu une valeur différente de ${formater(attendu)}`, `expected a value different from ${formater(attendu)}`),
      m(`attendu ${formater(attendu)}\nreçu    ${r()}`, `expected ${formater(attendu)}\nreceived ${r()}`),
    ],
    toBeTruthy: (): Verdict => [
      Boolean(recu),
      m(`attendu une valeur « fausse », reçu ${r()}`, `expected a falsy value, received ${r()}`),
      m(`attendu une valeur « vraie », reçu ${r()}`, `expected a truthy value, received ${r()}`),
    ],
    toBeFalsy: (): Verdict => [
      !recu,
      m(`attendu une valeur « vraie », reçu ${r()}`, `expected a truthy value, received ${r()}`),
      m(`attendu une valeur « fausse », reçu ${r()}`, `expected a falsy value, received ${r()}`),
    ],
    toBeNull: (): Verdict => [recu === null, m('attendu autre chose que null', 'expected something other than null'), m(`attendu null, reçu ${r()}`, `expected null, received ${r()}`)],
    toBeUndefined: (): Verdict => [recu === undefined, m('attendu une valeur définie', 'expected a defined value'), m(`attendu undefined, reçu ${r()}`, `expected undefined, received ${r()}`)],
    toBeDefined: (): Verdict => [recu !== undefined, m('attendu undefined', 'expected undefined'), m('attendu une valeur définie, reçu undefined', 'expected a defined value, received undefined')],
    toContain: (element: unknown): Verdict => {
      const ok = typeof recu === 'string' ? recu.includes(String(element)) : Array.isArray(recu) && recu.includes(element)
      return [
        ok,
        m(`${r()} ne devrait pas contenir ${formater(element)}`, `${r()} should not contain ${formater(element)}`),
        m(`${r()} devrait contenir ${formater(element)}`, `${r()} should contain ${formater(element)}`),
      ]
    },
    toHaveLength: (n: number): Verdict => {
      const longueur = (recu as { length?: number })?.length
      return [longueur === n, m(`longueur différente de ${n} attendue`, `expected a length other than ${n}`), m(`longueur attendue ${n}, reçue ${longueur}`, `expected length ${n}, received ${longueur}`)]
    },
    toBeGreaterThan: (n: number): Verdict => [(recu as number) > n, m(`attendu ≤ ${n}, reçu ${r()}`, `expected ≤ ${n}, received ${r()}`), m(`attendu > ${n}, reçu ${r()}`, `expected > ${n}, received ${r()}`)],
    toBeLessThan: (n: number): Verdict => [(recu as number) < n, m(`attendu ≥ ${n}, reçu ${r()}`, `expected ≥ ${n}, received ${r()}`), m(`attendu < ${n}, reçu ${r()}`, `expected < ${n}, received ${r()}`)],
    toBeCloseTo: (n: number, chiffres = 2): Verdict => [
      Math.abs((recu as number) - n) < 10 ** -chiffres / 2,
      m(`attendu loin de ${n}, reçu ${r()}`, `expected far from ${n}, received ${r()}`),
      m(`attendu ≈ ${n}, reçu ${r()}`, `expected ≈ ${n}, received ${r()}`),
    ],
    toMatch: (motif: RegExp | string): Verdict => {
      const ok = typeof motif === 'string' ? String(recu).includes(motif) : motif.test(String(recu))
      return [ok, m(`${r()} ne devrait pas correspondre à ${motif}`, `${r()} should not match ${motif}`), m(`${r()} devrait correspondre à ${motif}`, `${r()} should match ${motif}`)]
    },
    toThrow: (attendu?: string | RegExp): Verdict => {
      if (typeof recu !== 'function')
        throw new EchecAssertion(m('toThrow attend une fonction : expect(() => monCode()).toThrow()', 'toThrow expects a function: expect(() => myCode()).toThrow()'))
      try {
        ;(recu as () => unknown)()
      } catch (e) {
        const message = e instanceof Error ? e.message : String(e)
        const ok = attendu === undefined || (typeof attendu === 'string' ? message.includes(attendu) : attendu.test(message))
        return [
          ok,
          m(`la fonction n'aurait pas dû lever « ${message} »`, `the function should not have thrown "${message}"`),
          m(`erreur attendue ${formater(attendu)}, reçue « ${message} »`, `expected error ${formater(attendu)}, received "${message}"`),
        ]
      }
      return [false, '', m("la fonction devait lever une erreur, mais elle s'est terminée normalement", 'the function should have thrown, but it returned normally')]
    },
    // --- fonctions simulées ---
    toHaveBeenCalled: (): Verdict => {
      exigerMock(recu, 'toHaveBeenCalled')
      const n = recu.mock.calls.length
      return [n > 0, m(`attendu aucun appel, reçu ${n}`, `expected no calls, received ${n}`), m("attendu au moins un appel, mais la fonction n'a jamais été appelée", 'expected at least one call, but the function was never called')]
    },
    toHaveBeenCalledTimes: (fois: number): Verdict => {
      exigerMock(recu, 'toHaveBeenCalledTimes')
      const n = recu.mock.calls.length
      return [n === fois, m(`attendu un nombre d'appels différent de ${fois}`, `expected a call count other than ${fois}`), m(`attendu ${fois} appel(s), reçu ${n}`, `expected ${fois} call(s), received ${n}`)]
    },
    toHaveBeenCalledWith: (...args: unknown[]): Verdict => {
      exigerMock(recu, 'toHaveBeenCalledWith')
      const ok = recu.mock.calls.some((appel) => egalProfond(appel, args))
      const appels = recu.mock.calls.map((a) => formater(a)).join(', ') || m('aucun appel', 'no calls')
      return [
        ok,
        m(`attendu aucun appel avec ${formater(args)}`, `expected no call with ${formater(args)}`),
        m(`attendu un appel avec ${formater(args)}\nappels reçus : ${appels}`, `expected a call with ${formater(args)}\ncalls received: ${appels}`),
      ]
    },
    // --- éléments du DOM (comme @testing-library/jest-dom) ---
    toBeInTheDocument: (): Verdict => [
      recu instanceof Element && recu.isConnected,
      m(`${r()} ne devrait pas être dans la page`, `${r()} should not be in the document`),
      m(`élément absent de la page (reçu ${r()})`, `element not in the document (received ${r()})`),
    ],
    toHaveTextContent: (texte: string | RegExp): Verdict => {
      estElement(recu)
      const contenu = (recu as HTMLElement).textContent?.replace(/\s+/g, ' ').trim() ?? ''
      const ok = typeof texte === 'string' ? contenu.includes(texte) : texte.test(contenu)
      return [
        ok,
        m(`le texte ne devrait pas contenir ${formater(texte)}`, `the text should not contain ${formater(texte)}`),
        m(`texte attendu ${formater(texte)}, reçu ${formater(contenu)}`, `expected text ${formater(texte)}, received ${formater(contenu)}`),
      ]
    },
    toHaveValue: (valeur: string | number): Verdict => {
      estElement(recu)
      const v = (recu as HTMLInputElement).value
      const ok = typeof valeur === 'number' ? Number(v) === valeur : v === valeur
      return [ok, m(`valeur différente de ${formater(valeur)} attendue`, `expected a value other than ${formater(valeur)}`), m(`valeur attendue ${formater(valeur)}, reçue ${formater(v)}`, `expected value ${formater(valeur)}, received ${formater(v)}`)]
    },
    toBeDisabled: (): Verdict => {
      estElement(recu)
      return [(recu as HTMLButtonElement).matches(':disabled'), m(`${r()} ne devrait pas être désactivé`, `${r()} should not be disabled`), m(`${r()} devrait être désactivé`, `${r()} should be disabled`)]
    },
    toBeEnabled: (): Verdict => {
      estElement(recu)
      return [!(recu as HTMLButtonElement).matches(':disabled'), m(`${r()} devrait être désactivé`, `${r()} should be disabled`), m(`${r()} devrait être activé`, `${r()} should be enabled`)]
    },
    toBeChecked: (): Verdict => {
      estElement(recu)
      const el = recu as HTMLElement
      const coche = el instanceof HTMLInputElement ? el.checked : el.getAttribute('aria-checked') === 'true'
      return [coche, m(`${r()} ne devrait pas être coché`, `${r()} should not be checked`), m(`${r()} devrait être coché`, `${r()} should be checked`)]
    },
    toHaveAttribute: (nom: string, valeur?: string): Verdict => {
      estElement(recu)
      const v = (recu as HTMLElement).getAttribute(nom)
      const ok = v !== null && (valeur === undefined || v === valeur)
      const attendu = `${nom}${valeur !== undefined ? `=${formater(valeur)}` : ''}`
      return [ok, m(`l'attribut ${nom} ne devrait pas être présent`, `attribute ${nom} should not be present`), m(`attribut ${attendu} attendu, reçu ${formater(v)}`, `expected attribute ${attendu}, received ${formater(v)}`)]
    },
    toHaveFocus: (): Verdict => [
      document.activeElement === recu,
      m(`${r()} ne devrait pas avoir le focus`, `${r()} should not have focus`),
      m(`${r()} devrait avoir le focus (focus actuel : ${formater(document.activeElement)})`, `${r()} should have focus (current focus: ${formater(document.activeElement)})`),
    ],
  }
}

type Matchers = ReturnType<typeof matchers>
type Assertions = { [K in keyof Matchers]: (...args: Parameters<Matchers[K]>) => void }

function assertions(recu: unknown, inverse: boolean): Assertions {
  const tous = matchers(recu)
  return Object.fromEntries(
    Object.entries(tous).map(([nom, matcher]) => [
      nom,
      (...args: unknown[]) => {
        const [ok, siInverse, siEchec] = (matcher as (...a: unknown[]) => Verdict)(...args)
        if (ok === inverse) throw new EchecAssertion(`expect(…)${inverse ? '.not' : ''}.${nom} : ${inverse ? siInverse : siEchec}`)
      },
    ]),
  ) as Assertions
}

export function expect(recu: unknown) {
  return {
    ...assertions(recu, false),
    not: assertions(recu, true),
    /** await expect(promesse).rejects.toThrow('…') */
    rejects: {
      async toThrow(attendu?: string | RegExp) {
        try {
          await recu
        } catch (e) {
          expect(() => {
            throw e
          }).toThrow(attendu)
          return
        }
        throw new EchecAssertion(m('expect(…).rejects.toThrow : la promesse devait échouer, mais elle a réussi', 'expect(…).rejects.toThrow: the promise should have rejected, but it resolved'))
      },
    },
    /** await expect(promesse).resolves.toBe(…) */
    get resolves() {
      return {
        toBe: async (attendu: unknown) => expect(await recu).toBe(attendu),
        toEqual: async (attendu: unknown) => expect(await recu).toEqual(attendu),
      }
    },
  }
}

// ---------------------------------------------------------------------------
// 4. render et screen, branchés sur un « bac à sable »
// ---------------------------------------------------------------------------

// Les composants testés sont rendus hors de l'écran, dans une zone isolée :
// screen ne voit QUE cette zone (et pas le reste du playground).
const bacASable = document.createElement('div')
bacASable.setAttribute('data-bac-a-sable-tests', '')
Object.assign(bacASable.style, { position: 'fixed', left: '-10000px', top: '0', width: '480px' })

function bac() {
  if (!bacASable.isConnected) document.body.append(bacASable)
  return bacASable
}

const rendus: RenderResult[] = []

export function render(ui: ReactNode) {
  const conteneur = bac().appendChild(document.createElement('div'))
  const rendu = renderRTL(ui, { container: conteneur, baseElement: bac() })
  rendus.push(rendu)
  return rendu
}

// Démonte les composants rendus pendant un test (comme cleanup() de Testing Library).
function nettoyer() {
  for (const rendu of rendus.splice(0)) {
    rendu.unmount()
    rendu.container.remove()
  }
}

export const screen = new Proxy({} as ReturnType<typeof within>, {
  get: (_cible, cle) => Reflect.get(within(bac()), cle),
})

// ---------------------------------------------------------------------------
// 5. Exécuter les tests
// ---------------------------------------------------------------------------

export interface Resultat {
  chemin: string[]
  nom: string
  ok: boolean
  message?: string
  duree: number
}

const DELAI_MAX = 5000

export async function executer(tests: () => void, langue: 'fr' | 'en' = 'fr'): Promise<Resultat[]> {
  langueMessages = langue
  const declares = declarer(tests)
  const resultats: Resultat[] = []
  // On laisse d'abord la main au navigateur : le clic sur « Lancer » est terminé
  // avant que les tests ne commencent (et chaque test démarre sur un DOM à jour).
  await new Promise((resoudre) => setTimeout(resoudre, 0))
  for (const t of declares) {
    const debut = performance.now()
    try {
      for (const bloc of t.blocs) for (const avant of bloc.avant) await avant()
      await Promise.race([
        t.fn(),
        new Promise((_, rejeter) => setTimeout(() => rejeter(new Error(m(`le test a dépassé ${DELAI_MAX / 1000} s`, `the test took longer than ${DELAI_MAX / 1000} s`))), DELAI_MAX)),
      ])
      resultats.push({ chemin: t.chemin, nom: t.nom, ok: true, duree: performance.now() - debut })
    } catch (erreur) {
      const message = erreur instanceof Error ? erreur.message : String(erreur)
      resultats.push({ chemin: t.chemin, nom: t.nom, ok: false, message, duree: performance.now() - debut })
    } finally {
      for (const bloc of [...t.blocs].reverse()) for (const apres of bloc.apres) {
        try {
          await apres()
        } catch {
          // une erreur de nettoyage ne doit pas masquer le résultat du test
        }
      }
      nettoyer() // démonte les composants rendus pendant le test
    }
  }
  return resultats
}

// ---------------------------------------------------------------------------
// 6. L'interface : un bouton « Lancer » et la liste des résultats
// ---------------------------------------------------------------------------

/** langue="en" : interface et messages d'erreur en anglais (utilisé par les exemples traduits). */
export function LanceurDeTests({ tests, titre = 'Tests', langue = 'fr' }: { tests: () => void; titre?: string; langue?: 'fr' | 'en' }) {
  const en = langue === 'en'
  const [resultats, setResultats] = useState<Resultat[] | null>(null)
  const [enCours, setEnCours] = useState(false)

  async function lancer() {
    setEnCours(true)
    setResultats(await executer(tests, langue))
    setEnCours(false)
  }

  const echecs = resultats?.filter((r) => !r.ok).length ?? 0
  const reussis = (resultats?.length ?? 0) - echecs

  return (
    <section aria-label={titre} className="my-3 overflow-hidden rounded-xl border border-slate-500/25 bg-slate-500/5 font-mono text-sm">
      <header className="flex items-center justify-between gap-3 border-b border-slate-500/20 px-3 py-2">
        <span className="font-semibold">🧪 {titre}</span>
        <button
          onClick={lancer}
          disabled={enCours}
          className="rounded-lg bg-violet-600 px-3 py-1.5 font-sans font-semibold text-white transition hover:bg-violet-700 disabled:opacity-60"
        >
          {enCours ? (en ? '⏳ Running…' : '⏳ En cours…') : resultats ? (en ? '↻ Run again' : '↻ Relancer') : en ? '▶ Run the tests' : '▶ Lancer les tests'}
        </button>
      </header>
      {resultats && (
        <>
          <ul className="divide-y divide-slate-500/10">
            {resultats.map((r, i) => (
              <li key={i} className="px-3 py-1.5">
                <span aria-hidden>{r.ok ? '✅' : '❌'}</span>{' '}
                {r.chemin.filter(Boolean).map((c) => (
                  <span key={c} className="text-slate-500">
                    {c} ›{' '}
                  </span>
                ))}
                {r.nom} <span className="text-xs text-slate-500">({Math.round(r.duree)} ms)</span>
                {r.message && (
                  <pre className="mt-1 whitespace-pre-wrap rounded-lg bg-rose-500/10 p-2 text-xs text-rose-800 dark:text-rose-200">{r.message}</pre>
                )}
              </li>
            ))}
          </ul>
          <p
            role="status"
            className={`px-3 py-2 font-sans font-semibold ${echecs ? 'bg-rose-500/15 text-rose-800 dark:text-rose-200' : 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-200'}`}
          >
            {echecs ? '🔴' : '🟢'}{' '}
            {en
              ? `${reussis} passed, ${echecs} failed`
              : `${reussis} réussi${reussis > 1 ? 's' : ''}, ${echecs} échoué${echecs > 1 ? 's' : ''}`}
          </p>
        </>
      )}
    </section>
  )
}
