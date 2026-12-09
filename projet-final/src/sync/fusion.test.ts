import { describe, expect, it } from 'vitest'
import type { Article } from '../types.ts'
import { fusionner } from './fusion.ts'

const base: Article = { id: 'a', nom: 'Pommes', quantite: 1, rayon: 'fruits-legumes', pris: 0, supprime: 0, modifieLe: 100 }

describe('fusionner (last-write-wins)', () => {
  it('accepte un article inconnu localement', () => {
    expect(fusionner(undefined, base, false)).toEqual(base)
  })

  it('accepte la version distante si rien n’est en attente localement', () => {
    const distant = { ...base, nom: 'Poires', modifieLe: 200 }
    expect(fusionner(base, distant, false)).toEqual(distant)
  })

  it('garde une modification locale plus récente encore en attente', () => {
    const local = { ...base, nom: 'Local', modifieLe: 300 }
    const distant = { ...base, nom: 'Distant', modifieLe: 200 }
    expect(fusionner(local, distant, true)).toBeNull()
  })

  it('accepte la version distante plus récente même si une modification locale attend', () => {
    const local = { ...base, nom: 'Local', modifieLe: 200 }
    const distant = { ...base, nom: 'Distant', modifieLe: 300 }
    expect(fusionner(local, distant, true)).toEqual(distant)
  })

  it('ne réécrit pas un article identique', () => {
    expect(fusionner(base, { ...base }, false)).toBeNull()
  })
})
