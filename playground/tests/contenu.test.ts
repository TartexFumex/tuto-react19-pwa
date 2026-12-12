import { existsSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { modules, PARTIES } from '../src/contenu.ts'

const RACINE_COURS = resolve(dirname(fileURLToPath(import.meta.url)), '../../cours')

describe('le cours', () => {
  it('contient des modules dans chaque partie', () => {
    for (const partie of PARTIES) {
      expect(modules.filter((m) => m.partie === partie).length, partie).toBeGreaterThan(0)
    }
  })

  it('numérote les modules sans trou dans chaque partie', () => {
    for (const partie of PARTIES) {
      const numeros = modules.filter((m) => m.partie === partie).map((m) => Number(m.numero))
      expect(numeros).toEqual(numeros.map((_, i) => i + 1))
    }
  })
})

// Chaque module est vérifié en français et, s'il est traduit, en anglais.
const versions = modules.flatMap((m) =>
  (['fr', 'en'] as const).flatMap((langue) => {
    const contenu = m.contenu[langue]
    return contenu ? [[`${m.id} (${langue})`, { ...m, ...contenu, langue }] as const] : []
  }),
)

const MARQUEUR_OBJECTIFS = { fr: '🎯 **Objectifs**', en: '🎯 **Objectives**' }

describe.each(versions)('module %s', (_id, module) => {
  it('a un titre au format « # NN · emoji Titre »', () => {
    expect(module.lecon.split('\n')[0]).toMatch(new RegExp(`^# ${module.numero} · \\S+ .+`))
    expect(module.titre.length).toBeGreaterThan(3)
  })

  it('annonce ses objectifs', () => {
    expect(module.lecon).toContain(MARQUEUR_OBJECTIFS[module.langue])
  })

  it('a un quiz du même nombre de questions dans chaque langue', () => {
    expect(module.quiz.length).toBe(module.contenu.fr.quiz.length)
  })

  it('a des liens relatifs qui pointent vers des fichiers existants', () => {
    const liens = [...module.lecon.matchAll(/\]\(([^)#\s]+)\)/g)].map((m) => m[1]).filter((l) => !/^https?:/.test(l))
    for (const lien of liens) {
      expect(existsSync(resolve(RACINE_COURS, module.id, lien)), lien).toBe(true)
    }
  })

  it('a au moins un exemple', () => {
    expect(module.exemples.length).toBeGreaterThan(0)
  })

  it('a un quiz d’au moins 5 questions cohérentes', () => {
    expect(module.quiz.length).toBeGreaterThanOrEqual(5)
    for (const q of module.quiz) {
      expect(q.choix.length, q.question).toBeGreaterThanOrEqual(2)
      expect(new Set(q.choix).size, `choix en double : ${q.question}`).toBe(q.choix.length)
      expect(q.bonne, q.question).toBeGreaterThanOrEqual(0)
      expect(q.bonne, q.question).toBeLessThan(q.choix.length)
      expect(q.explication.length, q.question).toBeGreaterThan(10)
    }
  })
})
