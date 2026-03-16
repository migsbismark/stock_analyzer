import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const __dirname = dirname(fileURLToPath(import.meta.url))
const require = createRequire(import.meta.url)
const { yahooFinanceChartData } = require(join(__dirname, '../server/tools/yahooFinance.js'))

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'price-history-api',
      configureServer(server) {
        server.middlewares.use(async (req, res, next) => {
          if (req.url?.startsWith('/price-history')) {
            try {
              const url = new URL(req.url, 'http://localhost')
              const ticker = (url.searchParams.get('ticker') || '').toUpperCase()
              if (!ticker || !/^[A-Za-z]{1,5}$/.test(ticker)) {
                res.statusCode = 400
                res.setHeader('Content-Type', 'application/json')
                res.end(JSON.stringify({ error: 'Invalid ticker' }))
                return
              }
              const priceHistory = await yahooFinanceChartData(ticker)
              res.statusCode = 200
              res.setHeader('Content-Type', 'application/json')
              res.setHeader('Access-Control-Allow-Origin', '*')
              res.end(JSON.stringify({ ticker, priceHistory }))
            } catch (err) {
              res.statusCode = 500
              res.setHeader('Content-Type', 'application/json')
              res.end(JSON.stringify({ error: err.message }))
            }
            return
          }
          next()
        })
      },
    },
  ],
  server: {
    proxy: {
      '/analyze-stock': 'http://localhost:3001',
      '/health': 'http://localhost:3001',
    },
  },
})
