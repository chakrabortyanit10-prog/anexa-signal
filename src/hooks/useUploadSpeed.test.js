import { describe, it, expect, vi, afterEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import useUploadSpeed from './useUploadSpeed'
import { measureUploadSpeed } from '../services/uploadSpeed'

vi.mock('../services/uploadSpeed', () => ({
  measureUploadSpeed: vi.fn(),
}))

describe('useUploadSpeed', () => {
  afterEach(() => {
    vi.clearAllMocks()
  })

  it('should initialize with default states', () => {
    const { result } = renderHook(() => useUploadSpeed())

    expect(result.current.speed).toBe(null)
    expect(result.current.loading).toBe(false)
    expect(result.current.error).toBe(null)
    expect(result.current.lastMeasuredAt).toBe(null)
  })

  it('should measure upload speed successfully', async () => {
    measureUploadSpeed.mockResolvedValue(18.5)

    const { result } = renderHook(() => useUploadSpeed())

    await act(async () => {
      await result.current.runMeasurement()
    })

    expect(result.current.speed).toBe(18.5)
    expect(result.current.loading).toBe(false)
    expect(result.current.error).toBe(null)
    expect(result.current.lastMeasuredAt).toBeInstanceOf(Date)
  })

  it('should set loading during measurement', async () => {
    let resolveMeasurement

    measureUploadSpeed.mockReturnValue(
      new Promise((resolve) => {
        resolveMeasurement = resolve
      })
    )

    const { result } = renderHook(() => useUploadSpeed())

    let measurementPromise

    act(() => {
      measurementPromise = result.current.runMeasurement()
    })

    expect(result.current.loading).toBe(true)

    await act(async () => {
      resolveMeasurement(12)
      await measurementPromise
    })

    expect(result.current.loading).toBe(false)
    expect(result.current.speed).toBe(12)
  })

  it('should handle measurement errors', async () => {
    measureUploadSpeed.mockRejectedValue(
      new Error('Upload failed')
    )

    const { result } = renderHook(() => useUploadSpeed())

    await act(async () => {
      await result.current.runMeasurement()
    })

    expect(result.current.error).toBe('Upload failed')
    expect(result.current.loading).toBe(false)
    expect(result.current.speed).toBe(null)
  })

  it('should return null when measurement fails', async () => {
    measureUploadSpeed.mockRejectedValue(
      new Error('Upload failed')
    )

    const { result } = renderHook(() => useUploadSpeed())

    let response

    await act(async () => {
      response = await result.current.runMeasurement()
    })

    expect(response).toBe(null)
  })

  it('should handle non-error rejection values', async () => {
    measureUploadSpeed.mockRejectedValue('Unknown error')

    const { result } = renderHook(() => useUploadSpeed())

    await act(async () => {
      await result.current.runMeasurement()
    })

    expect(result.current.error).toBe(
      'Unable to measure upload speed.'
    )
  })
})