import { useEffect, useState } from 'react'
import './NetworkInformation.css'
function getNetworkConnection() {
  if (typeof navigator === 'undefined') {
    return null
  }

  return (
    navigator.connection ||
    navigator.mozConnection ||
    navigator.webkitConnection ||
    null
  )
}

function getNetworkInformation() {
  const connection = getNetworkConnection()

  if (!connection) {
    return {
      supported: false,
      type: null,
      effectiveType: null,
      downlink: null,
      rtt: null,
      saveData: null,
    }
  }

  return {
    supported: true,
    type: connection.type ?? null,
    effectiveType: connection.effectiveType ?? null,
    downlink: connection.downlink ?? null,
    rtt: connection.rtt ?? null,
    saveData: connection.saveData ?? null,
  }
}

function getOnlineStatus() {
  if (typeof navigator === 'undefined') {
    return null
  }

  return navigator.onLine
}

function formatValue(value, unit = '') {
  if (value === null || value === undefined) {
    return 'Unavailable'
  }

  return unit ? `${value} ${unit}` : String(value)
}

function NetworkInformation() {
  const [networkInfo, setNetworkInfo] = useState(
    getNetworkInformation
  )

  const [isOnline, setIsOnline] = useState(
    getOnlineStatus
  )

  useEffect(() => {
    const connection = getNetworkConnection()

    const updateNetworkInformation = () => {
      setNetworkInfo(getNetworkInformation())
    }

    const updateOnlineStatus = () => {
      setIsOnline(navigator.onLine)
    }

    connection?.addEventListener(
      'change',
      updateNetworkInformation
    )

    window.addEventListener('online', updateOnlineStatus)
    window.addEventListener('offline', updateOnlineStatus)

    return () => {
      connection?.removeEventListener(
        'change',
        updateNetworkInformation
      )

      window.removeEventListener(
        'online',
        updateOnlineStatus
      )

      window.removeEventListener(
        'offline',
        updateOnlineStatus
      )
    }
  }, [])

  const informationItems = [
    {
      label: 'Connection Type',
      value: networkInfo.supported
        ? formatValue(networkInfo.type)
        : 'Unsupported',
      description: 'Browser-reported network connection type',
    },
    {
      label: 'Effective Connection Type',
      value: networkInfo.supported
        ? formatValue(networkInfo.effectiveType)
        : 'Unsupported',
      description: 'Estimated connection category',
    },
    {
      label: 'Downlink Estimate',
      value: networkInfo.supported
        ? formatValue(networkInfo.downlink, 'Mbps')
        : 'Unsupported',
      description: 'Estimated downstream bandwidth',
    },
    {
      label: 'Round Trip Time',
      value: networkInfo.supported
        ? formatValue(networkInfo.rtt, 'ms')
        : 'Unsupported',
      description: 'Browser-reported estimated RTT',
    },
    {
      label: 'Data Saver',
      value: networkInfo.supported
        ? networkInfo.saveData === null
          ? 'Unavailable'
          : networkInfo.saveData
            ? 'Enabled'
            : 'Disabled'
        : 'Unsupported',
      description: 'Browser data-saving preference',
    },
  ]

  return (
    <section className="network-information">
      <div className="network-information-header">
        <div>
          <span className="network-information-eyebrow">
            NETWORK INTELLIGENCE
          </span>

          <h2>Network Information</h2>

          <p>
            Inspect browser-reported connection properties
            and network availability.
          </p>
        </div>
      </div>

      <div className="network-information-status-panel">
        <div>
          <span className="network-information-label">
            Internet Availability
          </span>

          <strong
            className={
              isOnline === null
                ? 'network-information-unknown'
                : isOnline
                  ? 'network-information-online'
                  : 'network-information-offline'
            }
          >
            {isOnline === null
              ? 'Unavailable'
              : isOnline
                ? 'Online'
                : 'Offline'}
          </strong>
        </div>

        <div>
          <span className="network-information-label">
            Network Information API
          </span>

          <strong
            className={
              networkInfo.supported
                ? 'network-information-online'
                : 'network-information-unknown'
            }
          >
            {networkInfo.supported
              ? 'Supported'
              : 'Unsupported'}
          </strong>
        </div>
      </div>

      <div className="network-information-grid">
        {informationItems.map((item) => (
          <article
            className="network-information-card"
            key={item.label}
          >
            <span className="network-information-card-label">
              {item.label}
            </span>

            <strong className="network-information-card-value">
              {item.value}
            </strong>

            <p>{item.description}</p>
          </article>
        ))}
      </div>

      <div className="network-information-notice">
        <strong>Measurement Notice</strong>

        <p>
          Network Information API availability and reported
          properties depend on the browser and operating system.
          Values are browser estimates, not guaranteed ISP
          measurements. Unsupported or unavailable properties
          are not replaced with fabricated values.
        </p>
      </div>
    </section>
  )
}

export default NetworkInformation
