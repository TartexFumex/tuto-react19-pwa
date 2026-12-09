import { useEffect, useState } from 'react'

function formater(octets = 0) {
  const unites = ['o', 'Ko', 'Mo', 'Go']
  let i = 0
  let v = octets
  while (v >= 1024 && i < unites.length - 1) {
    v /= 1024
    i++
  }
  return `${v.toFixed(1)} ${unites[i]}`
}

export default function QuotaStockage() {
  const [estimation, setEstimation] = useState<StorageEstimate | null>(null)
  const [persistant, setPersistant] = useState<boolean | null>(null)

  async function rafraichir() {
    setEstimation(await navigator.storage.estimate())
    setPersistant(await navigator.storage.persisted())
  }

  useEffect(() => {
    rafraichir()
  }, [])

  const pourcentage = estimation?.quota ? ((estimation.usage ?? 0) / estimation.quota) * 100 : 0

  return (
    <div>
      <p>
        Utilisé : <strong>{formater(estimation?.usage)}</strong> sur un quota de{' '}
        <strong>{formater(estimation?.quota)}</strong>
      </p>
      <div style={{ height: 12, background: '#8883', borderRadius: 99, overflow: 'hidden' }}>
        <div style={{ width: `${Math.max(pourcentage, 0.5)}%`, height: '100%', background: '#6d4aff' }} />
      </div>
      <p>
        Stockage persistant : <strong>{persistant === null ? '…' : persistant ? '✅ oui' : '❌ non (peut être effacé si l’appareil manque de place)'}</strong>
      </p>
      {!persistant && (
        <button
          onClick={async () => {
            await navigator.storage.persist()
            rafraichir()
          }}
        >
          Demander le stockage persistant
        </button>
      )}
    </div>
  )
}

// 🧪 Défis
// 1. Ajoute beaucoup de notes dans l'exemple Dexie puis reviens ici : l'utilisation a-t-elle bougé ?
// 2. Affiche le pourcentage utilisé avec une décimale.
