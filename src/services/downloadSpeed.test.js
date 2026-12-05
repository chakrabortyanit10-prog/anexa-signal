import { describe, it, expect, vi, afterEach } from 'vitest'
import { measureDownloadSpeed } from './downloadSpeed'

describe('measureDownloadSpeed', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it('should return a valid speed when download succeeds', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        arrayBuffer: vi.fn().mockResolvedValue(
          new ArrayBuffer(1024)
        ),
      })
    )

    const result = await measureDownloadSpeed()

    expect(result).toBeTypeOf('number')
    expect(Number.isFinite(result)).toBe(true)
    expect(result).toBeGreaterThan(0)
  })

  it('should reject when HTTP response is unsuccessful', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        status: 500,
      })
    )

    await expect(
      measureDownloadSpeed()
    ).rejects.toThrow(
      'Measurement request failed with HTTP 500.'
    )
  })

  it('should reject when network request fails', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockRejectedValue(new Error('Network error'))
    )

    await expect(
      measureDownloadSpeed()
    ).rejects.toThrow(
      'Download measurement failed. Check the connection or target URL.'
    )
  })

  it('should reject invalid URL input', async () => {
    await expect(
      measureDownloadSpeed('')
    ).rejects.toThrow(
      'A valid measurement URL is required.'
    )
  })

  it('should reject invalid URL format', async () => {
    await expect(
      measureDownloadSpeed('invalid-url')
    ).rejects.toThrow(
      'Invalid measurement URL format.'
    )
  })

  it('should reject unsupported protocols', async () => {
    await expect(
      measureDownloadSpeed('ftp://example.com')
    ).rejects.toThrow(
      'Invalid measurement URL format.'
    )
  })

  it('should not make a request for an invalid URL', async () => {
    const fetchMock = vi.fn()

    vi.stubGlobal('fetch', fetchMock)

    await expect(
      measureDownloadSpeed('invalid-url')
    ).rejects.toThrow(
      'Invalid measurement URL format.'
    )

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
      measureDownloadSpeed(
        '/api/network/download-test',
        20
      )
    ).rejects.toThrow(
      'Download measurement timed out.'
    )
  })
})