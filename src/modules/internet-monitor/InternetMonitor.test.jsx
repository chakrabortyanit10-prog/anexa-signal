
/**
 * ANEXA Signal
 * Internet Monitor Component Tests
 */

// @vitest-environment jsdom

import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
  afterEach,
} from 'vitest'

import {
  render,
  screen,
  fireEvent,
  waitFor,
  act,
  cleanup,
} from '@testing-library/react'

import InternetMonitor from './InternetMonitor'

import {
  getHistoryRecords,
  clearHistoryRecords,
} from '../../services/monitoringHistory'

describe('InternetMonitor', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn())
    clearHistoryRecords()
  })

  afterEach(() => {
    cleanup()
    clearHistoryRecords()
    vi.unstubAllGlobals()
    vi.useRealTimers()
    vi.clearAllMocks()
  })

  it('should render the initial monitoring state', () => {
    render(<InternetMonitor />)

    expect(
      screen.getByText('Internet Monitor')
    ).toBeTruthy()

    expect(
      screen.getByText('Monitoring Stopped')
    ).toBeTruthy()

    expect(
      screen.getByText('Unknown')
    ).toBeTruthy()

    expect(
      screen.getByText('Start Monitoring')
    ).toBeTruthy()
  })

  it('should connect successfully when the endpoint responds', async () => {
    fetch.mockResolvedValue({
      ok: true,
      json: async () => ({
        status: 'ok',
        timestamp: Date.now(),
      }),
    })

    render(<InternetMonitor />)

    fireEvent.click(
      screen.getByText('Start Monitoring')
    )

    expect(
      await screen.findByText('Connected')
    ).toBeTruthy()

    expect(
      screen.getByText('Monitoring Active')
    ).toBeTruthy()

    expect(
      screen.getByText('1', {
        selector: '.monitor-metric-card strong',
      })
    ).toBeTruthy()

    await waitFor(() => {
      const history = getHistoryRecords()

      expect(history).toHaveLength(1)
      expect(history[0].category).toBe('Internet Monitor')
      expect(history[0].event).toBe('Connection Check')
      expect(history[0].status).toBe('success')
      expect(history[0].value).toEqual(expect.any(Number))
      expect(history[0].unit).toBe('ms')
      expect(history[0].timestamp).toBeInstanceOf(Date)
    })
  })

  it('should handle failed connection checks', async () => {
    fetch.mockRejectedValue(
      new Error('Network unavailable')
    )

    render(<InternetMonitor />)

    fireEvent.click(
      screen.getByText('Start Monitoring')
    )

    expect(
      await screen.findByText('Disconnected')
    ).toBeTruthy()

    expect(
      screen.getByText('Network unavailable')
    ).toBeTruthy()

    await waitFor(() => {
      const history = getHistoryRecords()

      expect(history).toHaveLength(1)
      expect(history[0].category).toBe('Internet Monitor')
      expect(history[0].status).toBe('failed')
      expect(history[0].value).toBeNull()
      expect(history[0].details).toBe('Network unavailable')
    })
  })

  it('should stop monitoring when stop button is clicked', async () => {
    fetch.mockResolvedValue({
      ok: true,
      json: async () => ({
        status: 'ok',
        timestamp: Date.now(),
      }),
    })

    render(<InternetMonitor />)

    fireEvent.click(
      screen.getByText('Start Monitoring')
    )

    await screen.findByText('Connected')

    fireEvent.click(
      screen.getByText('Stop Monitoring')
    )

    expect(
      screen.getByText('Monitoring Stopped')
    ).toBeTruthy()

    expect(
      screen.getByText('Start Monitoring')
    ).toBeTruthy()

    expect(getHistoryRecords()).toHaveLength(1)
  })

  it('should perform repeated checks every 3 seconds', async () => {
    vi.useFakeTimers()

    fetch.mockResolvedValue({
      ok: true,
      json: async () => ({
        status: 'ok',
        timestamp: Date.now(),
      }),
    })

    render(<InternetMonitor />)

    await act(async () => {
      fireEvent.click(
        screen.getByText('Start Monitoring')
      )
    })

    expect(fetch).toHaveBeenCalledTimes(1)

    await act(async () => {
      await vi.advanceTimersByTimeAsync(3000)
    })

    expect(fetch).toHaveBeenCalledTimes(2)

    expect(getHistoryRecords()).toHaveLength(2)
  })
})
