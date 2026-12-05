/**
 * ANEXA Signal
 * Network Measurement Service
 */

const DEFAULT_TIMEOUT = 5000

export async function measureLatency(
  targetUrl = '/api/network/ping',
  timeout = DEFAULT_TIMEOUT
) {
  if (!targetUrl || typeof targetUrl !== 'string') {
    throw new Error('A valid measurement URL is required.')
  }

  // Allow valid absolute URLs or root-relative API paths
  if (
    !targetUrl.startsWith('/') &&
    !/^https?:\/\//i.test(targetUrl) &&
    !/^ftp:\/\//i.test(targetUrl)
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

    await response.json()

    const endTime = performance.now()

    return Number((endTime - startTime).toFixed(2))
  } catch (error) {
    if (error.name === 'AbortError') {
      throw new Error('Network measurement timed out.')
    }

    if (error.message.startsWith('Measurement request failed')) {
      throw error
    }

    throw new Error(
      'Network measurement failed. Check the connection or target URL.'
    )
  } finally {
    clearTimeout(timeoutId)
  }
}