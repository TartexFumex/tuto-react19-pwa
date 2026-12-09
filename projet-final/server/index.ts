import { createServer } from 'node:http'
import { gererApi } from './api.ts'

// Serveur autonome (facultatif) : `npm run serveur`.
// Pendant le développement, l'API est déjà servie par Vite (voir vite.config.ts).
const PORT = Number(process.env.PORT ?? 3001)

createServer(async (req, res) => {
  if (!(await gererApi(req, res))) {
    res.writeHead(404)
    res.end()
  }
}).listen(PORT, () => console.log(`🛒 API de synchronisation sur http://localhost:${PORT}/api`))
