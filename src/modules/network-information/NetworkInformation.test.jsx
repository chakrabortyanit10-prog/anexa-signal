
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest'

import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from '@testing-library/react'

import NetworkInformation from './NetworkInformation'

let connection
let originalConnectionDescriptor
let originalOnlineDescriptor

function setNavigatorProperties(networkConnection, online = true) {
  Object.defineProperty(navigator, 'connection', {
    configurable: true,
    value: networkConnection,
  })

  Object.defineProperty(navigator, 'onLine', {
    configurable: true,
    value: online,
  })
}

describe('NetworkInformation', () => {
  beforeEach(() => {
    originalConnectionDescriptor =
      Object.getOwnPropertyDescriptor(navigator, 'connection')

    originalOnlineDescriptor =
      Object.getOwnPropertyDescriptor(navigator, 'onLine')

    connection = new EventTarget()

    Object.assign(connection, {
      type: 'wifi',
      effectiveType: '4g',
      downlink: 10,
      rtt: 50,
      saveData: false,
    })

    setNavigatorProperties(connection, true)
  })

  afterEach(() => {
    cleanup()

    if (originalConnectionDescriptor) {
      Object.defineProperty(
        navigator,
        'connection',
        originalConnectionDescriptor
      )
    } else {
      delete navigator.connection
    }

    if (originalOnlineDescriptor) {
      Object.defineProperty(
        navigator,
        'onLine',
        originalOnlineDescriptor
      )
    } else {
      delete navigator.onLine
    }

    vi.restoreAllMocks()
  })

  it('renders the Network Information dashboard', () => {
    render(<NetworkInformation />)

    expect(
      screen.getByRole('heading', {
        name: 'Network Information',
      })
    ).toBeTruthy()

    expect(
      screen.getByText('Internet Availability')
    ).toBeTruthy()

    expect(
      screen.getByText('Network Information API')
    ).toBeTruthy()
  })

  it('displays browser-reported connection information', () => {
    render(<NetworkInformation />)

    expect(screen.getByText('Supported')).toBeTruthy()
    expect(screen.getByText('Online')).toBeTruthy()
    expect(screen.getByText('wifi')).toBeTruthy()
    expect(screen.getByText('4g')).toBeTruthy()
    expect(screen.getByText('10 Mbps')).toBeTruthy()
    expect(screen.getByText('50 ms')).toBeTruthy()
    expect(screen.getByText('Disabled')).toBeTruthy()
  })

  it('shows Unsupported when Network Information API is unavailable', () => {
    setNavigatorProperties(null, true)

    render(<NetworkInformation />)

    expect(
      screen.getAllByText('Unsupported').length
    ).toBeGreaterThanOrEqual(2)

    expect(screen.getByText('Online')).toBeTruthy()
  })

  it('updates the online status when the browser goes offline', () => {
    render(<NetworkInformation />)

    Object.defineProperty(navigator, 'onLine', {
      configurable: true,
      value: false,
    })

    fireEvent(window, new Event('offline'))

    expect(screen.getByText('Offline')).toBeTruthy()
  })

  it('updates connection information when connection changes', () => {
    render(<NetworkInformation />)

    connection.effectiveType = '3g'
    connection.downlink = 5
    connection.rtt = 100

    act(() => {
      connection.dispatchEvent(new Event('change'))
    })

    expect(screen.getByText('3g')).toBeTruthy()
    expect(screen.getByText('5 Mbps')).toBeTruthy()
    expect(screen.getByText('100 ms')).toBeTruthy()
  })

  it('removes event listeners when the component unmounts', () => {
    const removeConnectionListener = vi.spyOn(
      connection,
      'removeEventListener'
    )

    const removeWindowListener = vi.spyOn(
      window,
      'removeEventListener'
    )

    const { unmount } = render(<NetworkInformation />)

    unmount()

    expect(
      removeConnectionListener
    ).toHaveBeenCalledWith(
      'change',
      expect.any(Function)
    )

    expect(removeWindowListener).toHaveBeenCalledWith(
      'online',
      expect.any(Function)
    )

    expect(removeWindowListener).toHaveBeenCalledWith(
      'offline',
      expect.any(Function)
    )
  })
})
