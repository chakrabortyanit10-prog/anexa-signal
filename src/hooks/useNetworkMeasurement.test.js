
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import useNetworkMeasurement from './useNetworkMeasurement'
import { measureLatency } from '../services/networkMeasurement'

vi.mock('../services/networkMeasurement', () => ({
  measureLatency: vi.fn(),
}))

describe('useNetworkMeasurement', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('initializes with default state', () => {
    const { result } = renderHook(() => useNetworkMeasurement())

    expect(result.current.latency).toBe(null)
    expect(result.current.loading).toBe(false)
    expect(result.current.error).toBe(null)
    expect(result.current.lastMeasuredAt).toBe(null)
  })

  it('sets loading state during measurement', async () => {
    let resolveMeasurement

    measureLatency.mockReturnValue(
      new Promise((resolve) => {
        resolveMeasurement = resolve
      })
    )

    const { result } = renderHook(() => useNetworkMeasurement())

    let measurementPromise

    act(() => {
      measurementPromise = result.current.runMeasurement()
    })

    expect(result.current.loading).toBe(true)

    await act(async () => {
      resolveMeasurement(25.5)
      await measurementPromise
    })

    expect(result.current.loading).toBe(false)
  })

  it('stores successful latency measurement', async () => {
    measureLatency.mockResolvedValue(25.5)

    const { result } = renderHook(() => useNetworkMeasurement())

    await act(async () => {
      await result.current.runMeasurement()
    })

    expect(result.current.latency).toBe(25.5)
    expect(result.current.error).toBe(null)
  })

  it('updates lastMeasuredAt after successful measurement', async () => {
    measureLatency.mockResolvedValue(18.2)

    const { result } = renderHook(() => useNetworkMeasurement())

    await act(async () => {
      await result.current.runMeasurement()
    })

    expect(result.current.lastMeasuredAt).toBeInstanceOf(Date)
  })

  it('stores error when measurement fails', async () => {
    measureLatency.mockRejectedValue(
      new Error('Network measurement failed')
    )

    const { result } = renderHook(() => useNetworkMeasurement())

    await act(async () => {
      await result.current.runMeasurement()
    })

    expect(result.current.error).toBe(
      'Network measurement failed'
    )

    expect(result.current.latency).toBe(null)
  })

  it('returns null when measurement fails', async () => {
    measureLatency.mockRejectedValue(
      new Error('Network measurement failed')
    )

    const { result } = renderHook(() => useNetworkMeasurement())

    let returnedValue

    await act(async () => {
      returnedValue = await result.current.runMeasurement()
    })

    expect(returnedValue).toBe(null)
  })

  it('resets error before starting a new measurement', async () => {
    measureLatency.mockRejectedValueOnce(
      new Error('First failure')
    )

    measureLatency.mockResolvedValueOnce(20.1)

    const { result } = renderHook(() => useNetworkMeasurement())

    await act(async () => {
      await result.current.runMeasurement()
    })

    expect(result.current.error).toBe('First failure')

    await act(async () => {
      await result.current.runMeasurement()
    })

    expect(result.current.error).toBe(null)
    expect(result.current.latency).toBe(20.1)
  })

  it('always resets loading state after failure', async () => {
    measureLatency.mockRejectedValue(
      new Error('Network measurement failed')
    )

    const { result } = renderHook(() => useNetworkMeasurement())

    await act(async () => {
      await result.current.runMeasurement()
    })

    expect(result.current.loading).toBe(false)
  })
})
