import { afterEach, beforeEach, describe, expect, it, LanceurDeTests, vi, type Mock } from '../../mini-vitest.tsx'

interface Article {
  nom: string
  pris: boolean
  ajouteLe: number // timestamp
}

interface Dependances {
  notifier: (message: string) => void
  maintenant?: number
}

const JOUR = 24 * 60 * 60 * 1000

// La fonction testée reçoit ses dépendances en paramètre :
// en production on passe la vraie notification, en test un vi.fn().
function envoyerRappel(articles: Article[], { notifier, maintenant = Date.now() }: Dependances) {
  const restants = articles.filter((a) => !a.pris)
  if (restants.length === 0) return
  const anciens = restants.filter((a) => maintenant - a.ajouteLe > 7 * JOUR)
  if (anciens.length > 0) console.warn(`${anciens.length} article(s) attendent depuis plus d’une semaine`)
  notifier(`Il reste ${restants.length} article${restants.length > 1 ? 's' : ''} à acheter`)
}

const MAINTENANT = new Date('2026-12-24T10:00:00').getTime()

function tests() {
  describe('envoyerRappel', () => {
    let notifier: Mock<(message: string) => void>
    let avertissement: Mock

    beforeEach(() => {
      notifier = vi.fn()
      avertissement = vi.spyOn(console, 'warn').mockImplementation(() => {}) // on espionne… et on fait taire
    })
    afterEach(() => avertissement.mockRestore())

    it('notifie le nombre d’articles restants', () => {
      envoyerRappel(
        [
          { nom: 'Pommes', pris: false, ajouteLe: MAINTENANT },
          { nom: 'Pain', pris: true, ajouteLe: MAINTENANT },
          { nom: 'Lait', pris: false, ajouteLe: MAINTENANT },
        ],
        { notifier, maintenant: MAINTENANT },
      )
      expect(notifier).toHaveBeenCalledTimes(1)
      expect(notifier).toHaveBeenCalledWith('Il reste 2 articles à acheter')
    })

    it('ne dérange personne quand tout est pris', () => {
      envoyerRappel([{ nom: 'Pain', pris: true, ajouteLe: MAINTENANT }], { notifier, maintenant: MAINTENANT })
      expect(notifier).not.toHaveBeenCalled()
    })

    it('avertit pour les articles oubliés depuis plus d’une semaine (horloge injectée)', () => {
      const ilYADixJours = MAINTENANT - 10 * JOUR
      envoyerRappel([{ nom: 'Levure', pris: false, ajouteLe: ilYADixJours }], { notifier, maintenant: MAINTENANT })
      expect(avertissement).toHaveBeenCalledWith('1 article(s) attendent depuis plus d’une semaine')
      expect(notifier).toHaveBeenCalledWith('Il reste 1 article à acheter')
    })
  })

  describe('vi.fn() peut aussi répondre', () => {
    it('mockReturnValue et mockResolvedValue', async () => {
      const prixDuJour = vi.fn().mockReturnValue(199)
      expect(prixDuJour('pommes')).toBe(199)
      expect(prixDuJour).toHaveBeenCalledWith('pommes')

      const charger = vi.fn().mockResolvedValue({ articles: 3 })
      await expect(charger()).resolves.toEqual({ articles: 3 })
    })

    it('mockRejectedValue pour simuler une panne', async () => {
      const charger = vi.fn().mockRejectedValue(new Error('réseau indisponible'))
      await expect(charger()).rejects.toThrow('réseau')
    })
  })
}

export default function MocksEtEspions() {
  return (
    <div>
      <p>
        <code>envoyerRappel</code> appelle une notification et <code>console.warn</code>. Les tests remplacent la première par un{' '}
        <code>vi.fn()</code> et espionnent la seconde avec <code>vi.spyOn</code>. L'heure est <strong>injectée</strong> : les tests marchent
        n'importe quel jour.
      </p>
      <LanceurDeTests titre="rappel.test.ts" tests={tests} />
    </div>
  )
}

// 🧪 Défis
// 1. Supprime le .mockImplementation(() => {}) du spyOn : que vois-tu dans la console du navigateur ?
// 2. Ajoute un paramètre « silencieux entre 22 h et 8 h » et teste-le avec deux valeurs de maintenant.
// 3. Inspecte notifier.mock.calls dans un test : c'est un tableau des arguments de chaque appel.
