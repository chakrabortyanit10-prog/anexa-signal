import { describe, it, expect, vi, afterEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import useDownloadSpeed from './useDownloadSpeed'
import { measureDownloadSpeed } from '../services/downloadSpeed'

vi.mock('../services/downloadSpeed', () => ({
  measureDownloadSpeed: vi.fn(),
}))

describe('useDownloadSpeed', () => {
  afterEach(() => {
    vi.clearAllMocks()
  })

  it('should initialize with default states', () => {
    const { result } = renderHook(() => useDownloadSpeed())

    expect(result.current.speed).toBe(null)
    expect(result.current.loading).toBe(false)
    expect(result.current.error).toBe(null)
    expect(result.current.lastMeasuredAt).toBe(null)
  })

  it('should measure download speed successfully', async () => {
    measureDownloadSpeed.mockResolvedValue(25.5)

    const { result } = renderHook(() => useDownloadSpeed())

    await act(async () => {
      await result.current.runMeasurement()
    })

    expect(result.current.speed).toBe(25.5)
    expect(result.current.loading).toBe(false)
    expect(result.current.error).toBe(null)
    expect(result.current.lastMeasuredAt).toBeInstanceOf(Date)
  })

  it('should set loading during measurement', async () => {
    let resolveMeasurement

    measureDownloadSpeed.mockReturnValue(
      new Promise((resolve) => {
        resolveMeasurement = resolve
      })
    )

    const { result } = renderHook(() => useDownloadSpeed())

    let measurementPromise

    act(() => {
      measurementPromise = result.current.runMeasurement()
    })

    expect(result.current.loading).toBe(true)

    await act(async () => {
      resolveMeasurement(15)
      await measurementPromise
    })

    expect(result.current.loading).toBe(false)
    expect(result.current.speed).toBe(15)
  })

  it('should handle measurement errors', async () => {
    measureDownloadSpeed.mockRejectedValue(
      new Error('Download failed')
    )

    const { result } = renderHook(() => useDownloadSpeed())

    await act(async () => {
      await result.current.runMeasurement()
    })

    expect(result.current.error).toBe('Download failed')
    expect(result.current.loading).toBe(false)
    expect(result.current.speed).toBe(null)
  })

  it('should return null when measurement fails', async () => {
    measureDownloadSpeed.mockRejectedValue(
      new Error('Download failed')
    )

    const { result } = renderHook(() => useDownloadSpeed())

    let response

    await act(async () => {
      response = await result.current.runMeasurement()
    })

    expect(response).toBe(null)
  })

  it('should handle non-error rejection values', async () => {
    measureDownloadSpeed.mockRejectedValue('Unknown error')

    const { result } = renderHook(() => useDownloadSpeed())

    await act(async () => {
      await result.current.runMeasurement()
    })

    expect(result.current.error).toBe(
      'Unable to measure download speed.'
    )
  })
})