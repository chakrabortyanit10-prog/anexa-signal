/**
 * ANEXA Signal
 * Download Speed Measurement Service
 */

const DEFAULT_TIMEOUT = 15000

export async function measureDownloadSpeed(
  targetUrl = '/api/network/download-test',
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

  const controller = new AbortController()

  const timeoutId = setTimeout(() => {
    controller.abort()
  }, timeout)

  const startTime = performance.now()

  try {
    const response = await fetch(targetUrl, {
      method: 'GET',
      cache: 'no-store',
      signal: controller.signal,
    })

    if (!response.ok) {
      throw new Error(
        `Measurement request failed with HTTP ${response.status}.`
      )
    }

    const data = await response.arrayBuffer()

    const endTime = performance.now()
    const durationSeconds = (endTime - startTime) / 1000

    const bytesDownloaded = data.byteLength

    if (durationSeconds <= 0 || bytesDownloaded <= 0) {
      throw new Error('Invalid download measurement.')
    }

    const speedMbps =
      (bytesDownloaded * 8) / durationSeconds / 1_000_000

    return Number(speedMbps.toFixed(2))
  } catch (error) {
    if (error.name === 'AbortError') {
      throw new Error('Download measurement timed out.')
    }

    if (
      error.message.startsWith('Measurement request failed')
    ) {
      throw error
    }

    if (error.message === 'Invalid download measurement.') {
      throw error
    }

    throw new Error(
      'Download measurement failed. Check the connection or target URL.'
    )
  } finally {
    clearTimeout(timeoutId)
  }
}