
import {
  afterEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest'

import { runConnectionDiagnostics } from './connectionDiagnostics'

describe('runConnectionDiagnostics', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('returns successful diagnostics when backend responds correctly', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: vi.fn().mockResolvedValue({
          status: 'ok',
          timestamp: 1796398166310,
        }),
      })
    )

    const result = await runConnectionDiagnostics()

    expect(result.success).toBe(true)
    expect(result.status).toBe(200)
    expect(result.serverStatus).toBe('ok')
    expect(result.timestamp).toBe(1796398166310)
    expect(result.error).toBeNull()
    expect(result.responseTime).toBeGreaterThanOrEqual(0)
  })

  it('returns failure when backend responds with HTTP error', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        status: 500,
        json: vi.fn().mockResolvedValue({
          status: 'error',
        }),
      })
    )

    const result = await runConnectionDiagnostics()

    expect(result.success).toBe(false)
    expect(result.status).toBe(500)
    expect(result.error).toBe('Server returned HTTP 500')
  })

  it('returns failure when backend cannot be reached', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockRejectedValue(
        new TypeError('Failed to fetch')
      )
    )

    const result = await runConnectionDiagnostics()

    expect(result.success).toBe(false)
    expect(result.status).toBeNull()
    expect(result.error).toBe(
      'Unable to reach the backend server'
    )
  })

  it('handles an unexpected server response', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: vi.fn().mockResolvedValue({
          status: 'unexpected',
          timestamp: 123456,
        }),
      })
    )

    const result = await runConnectionDiagnostics()

    expect(result.success).toBe(false)
    expect(result.status).toBe(200)
    expect(result.serverStatus).toBe('unexpected')
    expect(result.error).toBe('Unexpected server response')
  })

  it('handles invalid JSON responses', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: vi.fn().mockRejectedValue(
          new Error('Invalid JSON')
        ),
      })
    )

    const result = await runConnectionDiagnostics()

    expect(result.success).toBe(false)
    expect(result.status).toBe(200)
    expect(result.serverStatus).toBeNull()
    expect(result.error).toBe('Unexpected server response')
  })
})
