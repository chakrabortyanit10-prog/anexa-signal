
import express from 'express'

const app = express()

const PORT = process.env.PORT || 3001
const allowedOrigin = process.env.CORS_ORIGIN

app.use(express.json())

// CORS Configuration
app.use((req, res, next) => {
  const origin = req.headers.origin

  if (
    !origin ||
    !allowedOrigin ||
    origin === allowedOrigin ||
    origin.startsWith('http://localhost:')
  ) {
    if (origin) {
      res.setHeader('Access-Control-Allow-Origin', origin)
      res.setHeader('Vary', 'Origin')
    }
  }

  res.setHeader(
    'Access-Control-Allow-Methods',
    'GET, POST, OPTIONS'
  )

  res.setHeader(
    'Access-Control-Allow-Headers',
    'Content-Type, Accept'
  )

  if (req.method === 'OPTIONS') {
    return res.sendStatus(204)
  }

  next()
})

// Connectivity Endpoint
app.get('/api/network/ping', (req, res) => {
  res.status(200).json({
    status: 'ok',
    timestamp: Date.now(),
  })
})

// Download Test Endpoint
const DOWNLOAD_TEST_SIZE = 5 * 1024 * 1024

const downloadTestPayload = Buffer.alloc(
  DOWNLOAD_TEST_SIZE,
  'A'
)

app.get('/api/network/download-test', (req, res) => {
  res.set({
    'Content-Type': 'application/octet-stream',
    'Content-Length': DOWNLOAD_TEST_SIZE,
    'Cache-Control': 'no-store, no-cache, must-revalidate',
    Pragma: 'no-cache',
  })

  res.status(200).send(downloadTestPayload)
})

// Upload Test Endpoint
app.post('/api/network/upload-test', (req, res) => {
  let receivedBytes = 0

  req.on('data', (chunk) => {
    receivedBytes += chunk.length
  })

  req.on('end', () => {
    res.status(200).json({
      status: 'ok',
      receivedBytes,
      timestamp: Date.now(),
    })
  })
})

// Start Server
app.listen(PORT, '0.0.0.0', () => {
  console.log(`ANEXA Signal server running on port ${PORT}`)
})
