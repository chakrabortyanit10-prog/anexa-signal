
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest'

import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react'

import NetworkPerformance from './NetworkPerformance'

const mocks = vi.hoisted(() => ({
  measureLatency: vi.fn(),
  measureDownload: vi.fn(),
  measureUpload: vi.fn(),
}))

vi.mock('../../hooks/useNetworkMeasurement', () => ({
  default: () => ({
    latency: null,
    loading: false,
    error: null,
    lastMeasuredAt: null,
    runMeasurement: mocks.measureLatency,
  }),
}))

vi.mock('../../hooks/useDownloadSpeed', () => ({
  default: () => ({
    speed: null,
    loading: false,
    error: null,
    lastMeasuredAt: null,
    runMeasurement: mocks.measureDownload,
  }),
}))

vi.mock('../../hooks/useUploadSpeed', () => ({
  default: () => ({
    speed: null,
    loading: false,
    error: null,
    lastMeasuredAt: null,
    runMeasurement: mocks.measureUpload,
  }),
}))

describe('NetworkPerformance', () => {
  beforeEach(() => {
    vi.clearAllMocks()

    mocks.measureLatency.mockResolvedValue(25)
    mocks.measureDownload.mockResolvedValue(50)
    mocks.measureUpload.mockResolvedValue(20)
  })

  afterEach(() => {
    cleanup()
  })

  it('renders the Network Performance dashboard', () => {
    render(<NetworkPerformance />)

    expect(
      screen.getByRole('heading', {
        name: 'Network Performance',
      })
    ).toBeTruthy()

    expect(
      screen.getByRole('button', {
        name: 'Test Latency',
      })
    ).toBeTruthy()

    expect(
      screen.getByRole('button', {
        name: 'Test Download',
      })
    ).toBeTruthy()

    expect(
      screen.getByRole('button', {
        name: 'Test Upload',
      })
    ).toBeTruthy()
  })

  it('records a successful latency measurement in history', async () => {
    render(<NetworkPerformance />)

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Test Latency',
      })
    )

    await waitFor(() => {
      expect(
        mocks.measureLatency
      ).toHaveBeenCalledTimes(1)

      expect(
        screen.getAllByText('25 ms').length
      ).toBeGreaterThan(0)
    })

    expect(
      screen.getByText(/Recent successful measurements/)
    ).toBeTruthy()
  })

  it('generates a latency trend after two successful measurements', async () => {
    mocks.measureLatency
      .mockResolvedValueOnce(25)
      .mockResolvedValueOnce(35)

    render(<NetworkPerformance />)

    const latencyButton = screen.getByRole('button', {
      name: 'Test Latency',
    })

    fireEvent.click(latencyButton)

    await waitFor(() => {
      expect(
        mocks.measureLatency
      ).toHaveBeenCalledTimes(1)
    })

    fireEvent.click(latencyButton)

    await waitFor(() => {
      expect(
        mocks.measureLatency
      ).toHaveBeenCalledTimes(2)

      expect(
        screen.getByRole('img', {
          name: 'Latency Trend based on 2 actual measurements',
        })
      ).toBeTruthy()
    })

    expect(
      screen.getAllByText('35 ms').length
    ).toBeGreaterThan(0)
  })

  it('does not record a failed measurement in history', async () => {
    mocks.measureLatency.mockResolvedValueOnce(null)

    render(<NetworkPerformance />)

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Test Latency',
      })
    )

    await waitFor(() => {
      expect(
        mocks.measureLatency
      ).toHaveBeenCalledTimes(1)
    })

    expect(
      screen.getByText('No measurements recorded yet.')
    ).toBeTruthy()

    expect(
      screen.queryByRole('img', {
        name: /Latency Trend based on/,
      })
    ).toBeNull()
  })

  it('shows the insufficient data state before enough measurements', () => {
    render(<NetworkPerformance />)

    expect(
      screen.getAllByText('Insufficient measurement data')
    ).toHaveLength(3)
  })
})
