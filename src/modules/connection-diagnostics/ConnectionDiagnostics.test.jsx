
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

import ConnectionDiagnostics from './ConnectionDiagnostics'

import {
  runConnectionDiagnostics,
} from '../../services/connectionDiagnostics'

vi.mock('../../services/connectionDiagnostics', () => ({
  runConnectionDiagnostics: vi.fn(),
}))

describe('ConnectionDiagnostics', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  afterEach(() => {
    cleanup()
  })

  it('renders the Connection Diagnostics dashboard', () => {
    render(<ConnectionDiagnostics />)

    expect(
      screen.getByRole('heading', {
        name: 'Connection Diagnostics',
      })
    ).toBeTruthy()

    expect(
      screen.getByRole('button', {
        name: 'Run Diagnostics',
      })
    ).toBeTruthy()

    expect(screen.getByText('Not Tested')).toBeTruthy()
    expect(screen.getByText('Waiting for test')).toBeTruthy()
  })

  it('displays successful diagnostic results', async () => {
    runConnectionDiagnostics.mockResolvedValue({
      success: true,
      status: 200,
      responseTime: 25,
      serverStatus: 'ok',
      timestamp: 1796398166310,
      error: null,
    })

    render(<ConnectionDiagnostics />)

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Run Diagnostics',
      })
    )

    await waitFor(() => {
      expect(screen.getByText('Connected')).toBeTruthy()
      expect(screen.getByText('Passed')).toBeTruthy()
      expect(screen.getByText('Successful')).toBeTruthy()
      expect(screen.getByText('200')).toBeTruthy()
      expect(screen.getByText('25 ms')).toBeTruthy()
      expect(screen.getByText('ok')).toBeTruthy()
    })

    expect(runConnectionDiagnostics).toHaveBeenCalledTimes(1)
  })

  it('displays diagnostic failure details', async () => {
    runConnectionDiagnostics.mockResolvedValue({
      success: false,
      status: null,
      responseTime: 5000,
      serverStatus: null,
      timestamp: null,
      error: 'Unable to reach the backend server',
    })

    render(<ConnectionDiagnostics />)

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Run Diagnostics',
      })
    )

    await waitFor(() => {
      expect(screen.getByText('Connection Failed')).toBeTruthy()
      expect(screen.getByText('Failed')).toBeTruthy()
      expect(screen.getByText('Unsuccessful')).toBeTruthy()
      expect(
        screen.getByText('Unable to reach the backend server')
      ).toBeTruthy()
    })
  })

  it('shows an error when an unexpected exception occurs', async () => {
    runConnectionDiagnostics.mockRejectedValue(
      new Error('Unexpected error')
    )

    render(<ConnectionDiagnostics />)

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Run Diagnostics',
      })
    )

    await waitFor(() => {
      expect(
        screen.getByText('An unexpected diagnostic error occurred')
      ).toBeTruthy()
    })
  })
})
