/**
 * ANEXA Signal
 * Upload Speed Measurement Service
 */

const DEFAULT_TIMEOUT = 15000
const DEFAULT_UPLOAD_SIZE = 5 * 1024 * 1024 // 5 MB

export async function measureUploadSpeed(
  targetUrl = '/api/network/upload-test',
  timeout = DEFAULT_TIMEOUT
) {
  if (!targetUrl || typeof targetUrl !== 'string') {
    throw new Error('A valid measurement URL is required.')
  }

  if (
    !targetUrl.startsWith('/') &&
    !/^https?:\/\//i.test(targetUrl)
  ) {
    throw new Error('Invalid measurement URL format.')
  }

  let parsedUrl

  try {
    const baseOrigin =
      globalThis.location?.origin || 'http://localhost'

    parsedUrl = new URL(targetUrl, baseOrigin)
  } catch {
    throw new Error('Invalid measurement URL format.')
  }

  if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
    throw new Error('Only HTTP and HTTPS URLs are supported.')
  }

  const uploadPayload = new Uint8Array(
    DEFAULT_UPLOAD_SIZE
  )

  const controller = new AbortController()

  const timeoutId = setTimeout(() => {
    controller.abort()
  }, timeout)

  const startTime = performance.now()

  try {
    const response = await fetch(targetUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/octet-stream',
      },
      body: uploadPayload,
      cache: 'no-store',
      signal: controller.signal,
    })

    if (!response.ok) {
      throw new Error(
        `Measurement request failed with HTTP ${response.status}.`
      )
    }

    const result = await response.json()

    const endTime = performance.now()
    const durationSeconds = (endTime - startTime) / 1000

    const bytesUploaded = result.receivedBytes

    if (
      durationSeconds <= 0 ||
      !Number.isFinite(bytesUploaded) ||
      bytesUploaded <= 0
    ) {
      throw new Error('Invalid upload measurement.')
    }

    const speedMbps =
      (bytesUploaded * 8) /
      durationSeconds /
      1_000_000

    return Number(speedMbps.toFixed(2))
  } catch (error) {
    if (error.name === 'AbortError') {
      throw new Error('Upload measurement timed out.')
    }

    if (
      error.message.startsWith('Measurement request failed')
    ) {
      throw error
    }

    if (error.message === 'Invalid upload measurement.') {
      throw error
    }

    throw new Error(
      'Upload measurement failed. Check the connection or target URL.'
    )
  } finally {
    clearTimeout(timeoutId)
  }
}