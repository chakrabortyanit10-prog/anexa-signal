import { describe, it, expect, vi, afterEach } from 'vitest'
import { measureUploadSpeed } from './uploadSpeed'

describe('measureUploadSpeed', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it('should return a valid speed when upload succeeds', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: vi.fn().mockResolvedValue({
          status: 'ok',
          receivedBytes: 5 * 1024 * 1024,
          timestamp: Date.now(),
        }),
      })
    )

    const result = await measureUploadSpeed()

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
      measureUploadSpeed()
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
      measureUploadSpeed()
    ).rejects.toThrow(
      'Upload measurement failed. Check the connection or target URL.'
    )
  })

  it('should reject invalid URL input', async () => {
    await expect(
      measureUploadSpeed('')
    ).rejects.toThrow(
      'A valid measurement URL is required.'
    )
  })

  it('should reject invalid URL format', async () => {
    await expect(
      measureUploadSpeed('invalid-url')
    ).rejects.toThrow(
      'Invalid measurement URL format.'
    )
  })

  it('should reject unsupported protocols', async () => {
    await expect(
      measureUploadSpeed('ftp://example.com')
    ).rejects.toThrow(
      'Invalid measurement URL format.'
    )
  })

  it('should not make a request for an invalid URL', async () => {
    const fetchMock = vi.fn()

    vi.stubGlobal('fetch', fetchMock)

    await expect(
      measureUploadSpeed('invalid-url')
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
      measureUploadSpeed(
        '/api/network/upload-test',
        20
      )
    ).rejects.toThrow(
      'Upload measurement timed out.'
    )
  })
})