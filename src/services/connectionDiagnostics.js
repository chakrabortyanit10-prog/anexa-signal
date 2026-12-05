
const DIAGNOSTICS_ENDPOINT = '/api/network/ping'

const DEFAULT_TIMEOUT = 5000

export async function runConnectionDiagnostics({
  timeout = DEFAULT_TIMEOUT,
} = {}) {
  const startTime = performance.now()

  const controller = new AbortController()

  const timeoutId = setTimeout(() => {
    controller.abort()
  }, timeout)

  try {
    const response = await fetch(DIAGNOSTICS_ENDPOINT, {
      method: 'GET',
      cache: 'no-store',
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
      },
    })

    const responseTime = Math.round(
      performance.now() - startTime
    )

    let responseData = null

    try {
      responseData = await response.json()
    } catch {
      responseData = null
    }

    if (!response.ok) {
      return {
        success: false,
        status: response.status,
        responseTime,
        serverStatus: null,
        timestamp: Date.now(),
        error: `Server returned HTTP ${response.status}`,
      }
    }

    return {
      success: responseData?.status === 'ok',
      status: response.status,
      responseTime,
      serverStatus: responseData?.status ?? null,
      timestamp: responseData?.timestamp ?? null,
      error:
        responseData?.status === 'ok'
          ? null
          : 'Unexpected server response',
    }
  } catch (error) {
    const responseTime = Math.round(
      performance.now() - startTime
    )

    return {
      success: false,
      status: null,
      responseTime,
      serverStatus: null,
      timestamp: null,
      error:
        error.name === 'AbortError'
          ? 'Connection check timed out'
          : 'Unable to reach the backend server',
    }
  } finally {
    clearTimeout(timeoutId)
  }
}
