import { describe, it, expect, vi, afterEach } from 'vitest'
import { measureLatency } from './networkMeasurement'

describe('measureLatency', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it('should return a measurement when the request succeeds', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: vi.fn().mockResolvedValue({
          status: 'ok',
          timestamp: Date.now(),
        }),
      })
    )

    const result = await measureLatency()

    expect(result).toBeTypeOf('number')
    expect(Number.isFinite(result)).toBe(true)
  })

  it('should reject when the HTTP response is unsuccessful', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        status: 500,
      })
    )

    await expect(
      measureLatency()
    ).rejects.toThrow('Measurement request failed with HTTP 500.')
  })

  it('should reject when the network request fails', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockRejectedValue(new Error('Network error'))
    )

    await expect(
      measureLatency()
    ).rejects.toThrow(
      'Network measurement failed. Check the connection or target URL.'
    )
  })

  it('should reject an invalid URL input', async () => {
    await expect(
      measureLatency('')
    ).rejects.toThrow('A valid measurement URL is required.')
  })

  it('should reject an invalid URL format', async () => {
    await expect(
      measureLatency('invalid-url')
    ).rejects.toThrow('Invalid measurement URL format.')
  })

  it('should reject unsupported protocols', async () => {
    await expect(
      measureLatency('ftp://example.com')
    ).rejects.toThrow('Only HTTP and HTTPS URLs are supported.')
  })

  it('should not make a request for an invalid URL', async () => {
    const fetchMock = vi.fn()

    vi.stubGlobal('fetch', fetchMock)

    await expect(
      measureLatency('invalid-url')
    ).rejects.toThrow('Invalid measurement URL format.')

    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('should reject when the request times out', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn((url, options) => {
        return new Promise((_, reject) => {
          options.signal.addEventListener('abort', () => {
            const error = new Error('Request aborted')
            error.name = 'AbortError'
            reject(error)
          })
        })
      })
    )

    await expect(
      measureLatency('/api/network/ping', 20)
    ).rejects.toThrow('Network measurement timed out.')
  })
})