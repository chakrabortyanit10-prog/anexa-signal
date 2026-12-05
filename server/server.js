import express from 'express'

const app = express()
const PORT = 3001

app.use(express.json())

// ========================================
// Network Connectivity Endpoint
// ========================================

app.get('/api/network/ping', (req, res) => {
  res.status(200).json({
    status: 'ok',
    timestamp: Date.now(),
  })
})

// ========================================
// Download Speed Test Endpoint
// ========================================

const DOWNLOAD_TEST_SIZE = 5 * 1024 * 1024 // 5 MB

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

// ========================================
// Upload Speed Test Endpoint
// ========================================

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

// ========================================
// Start Server
// ========================================

app.listen(PORT, () => {
  console.log(
    `ANEXA Signal server running on http://localhost:${PORT}`
  )
})