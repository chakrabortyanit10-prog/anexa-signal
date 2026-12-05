
import { useEffect, useRef, useState } from 'react'

import {
  addHistoryRecord,
} from '../../services/monitoringHistory'

import './InternetMonitor.css'

const MONITOR_INTERVAL = 3000

function InternetMonitor() {
  const [isMonitoring, setIsMonitoring] = useState(false)
  const [connectionStatus, setConnectionStatus] = useState('Unknown')
  const [latency, setLatency] = useState(null)
  const [totalChecks, setTotalChecks] = useState(0)
  const [successfulChecks, setSuccessfulChecks] = useState(0)
  const [failedChecks, setFailedChecks] = useState(0)
  const [lastCheckedAt, setLastCheckedAt] = useState(null)
  const [error, setError] = useState(null)
  const [monitoringStartedAt, setMonitoringStartedAt] = useState(null)

  const intervalRef = useRef(null)
  const requestRef = useRef(null)
  const monitoringRef = useRef(false)

  const checkConnection = async () => {
    if (requestRef.current) return

    const controller = new AbortController()
    requestRef.current = controller

    const startTime = performance.now()

    try {
      const response = await fetch('/api/network/ping', {
        method: 'GET',
        cache: 'no-store',
        signal: controller.signal,
      })

      const measuredLatency = Number(
        (performance.now() - startTime).toFixed(2)
      )

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`)
      }

      const data = await response.json()

      if (data.status !== 'ok') {
        throw new Error('Unexpected server response.')
      }

      setConnectionStatus('Connected')
      setLatency(measuredLatency)
      setSuccessfulChecks((previous) => previous + 1)
      setTotalChecks((previous) => previous + 1)
      setLastCheckedAt(new Date())
      setError(null)

      addHistoryRecord({
        category: 'Internet Monitor',
        event: 'Connection Check',
        status: 'success',
        value: measuredLatency,
        unit: 'ms',
        details: 'Backend connectivity verified successfully. HTTP 200.',
      })
    } catch (err) {
      if (err.name !== 'AbortError') {
        const errorMessage =
          err.message || 'Connection check failed.'

        setConnectionStatus('Disconnected')
        setLatency(null)
        setFailedChecks((previous) => previous + 1)
        setTotalChecks((previous) => previous + 1)
        setLastCheckedAt(new Date())
        setError(errorMessage)

        addHistoryRecord({
          category: 'Internet Monitor',
          event: 'Connection Check',
          status: 'failed',
          value: null,
          unit: null,
          details: errorMessage,
        })
      }
    } finally {
      requestRef.current = null
    }
  }

  const startMonitoring = async () => {
    if (monitoringRef.current) return

    monitoringRef.current = true
    setIsMonitoring(true)
    setMonitoringStartedAt(new Date())
    setError(null)

    await checkConnection()

    if (monitoringRef.current) {
      intervalRef.current = setInterval(() => {
        checkConnection()
      }, MONITOR_INTERVAL)
    }
  }

  const stopMonitoring = () => {
    monitoringRef.current = false
    setIsMonitoring(false)

    if (intervalRef.current) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }

    if (requestRef.current) {
      requestRef.current.abort()
      requestRef.current = null
    }
  }

  useEffect(() => {
    return () => {
      monitoringRef.current = false

      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }

      if (requestRef.current) {
        requestRef.current.abort()
      }
    }
  }, [])

  const availability =
    totalChecks > 0
      ? ((successfulChecks / totalChecks) * 100).toFixed(2)
      : null

  return (
    <section className="internet-monitor">
      <div className="internet-monitor-header">
        <div>
          <span className="monitor-eyebrow">
            NETWORK INTELLIGENCE
          </span>

          <h2>Internet Monitor</h2>

          <p>
            Monitor your connection availability and response time.
          </p>
        </div>

        <div className={`monitor-status ${isMonitoring ? 'active' : ''}`}>
          <span className="monitor-status-dot" />
          {isMonitoring ? 'Monitoring Active' : 'Monitoring Stopped'}
        </div>
      </div>

      <div className="monitor-control-panel">
        <div className="monitor-control-info">
          <h3>Connection Monitoring</h3>

          <p>
            Checks the configured ANEXA Signal server endpoint every 3 seconds.
          </p>
        </div>

        <div className="monitor-control-actions">
          {!isMonitoring ? (
            <button
              className="monitor-button start"
              type="button"
              onClick={startMonitoring}
            >
              Start Monitoring
            </button>
          ) : (
            <button
              className="monitor-button stop"
              type="button"
              onClick={stopMonitoring}
            >
              Stop Monitoring
            </button>
          )}
        </div>
      </div>

      <div className="monitor-metrics-grid">
        <div className="monitor-metric-card">
          <span className="monitor-metric-label">
            Connection Status
          </span>

          <strong>{connectionStatus}</strong>

          <span className="monitor-metric-description">
            Current endpoint status
          </span>
        </div>

        <div className="monitor-metric-card">
          <span className="monitor-metric-label">
            Response Time
          </span>

          <strong>
            {latency !== null ? `${latency} ms` : '--'}
          </strong>

          <span className="monitor-metric-description">
            HTTP response duration
          </span>
        </div>

        <div className="monitor-metric-card">
          <span className="monitor-metric-label">
            Availability
          </span>

          <strong>
            {availability !== null ? `${availability}%` : '--'}
          </strong>

          <span className="monitor-metric-description">
            Successful checks
          </span>
        </div>

        <div className="monitor-metric-card">
          <span className="monitor-metric-label">
            Total Checks
          </span>

          <strong>{totalChecks}</strong>

          <span className="monitor-metric-description">
            Completed monitoring checks
          </span>
        </div>
      </div>

      <div className="monitor-details-grid">
        <div className="monitor-details-panel">
          <h3>Monitoring Statistics</h3>

          <div className="monitor-detail-row">
            <span>Successful Checks</span>
            <strong>{successfulChecks}</strong>
          </div>

          <div className="monitor-detail-row">
            <span>Failed Checks</span>
            <strong>{failedChecks}</strong>
          </div>

          <div className="monitor-detail-row">
            <span>Last Checked</span>
            <strong>
              {lastCheckedAt
                ? lastCheckedAt.toLocaleTimeString()
                : 'Not checked'}
            </strong>
          </div>

          <div className="monitor-detail-row">
            <span>Monitoring Started</span>
            <strong>
              {monitoringStartedAt
                ? monitoringStartedAt.toLocaleTimeString()
                : 'Not started'}
            </strong>
          </div>
        </div>

        <div className="monitor-details-panel">
          <h3>Connection Information</h3>

          <div className="monitor-detail-row">
            <span>Monitoring Endpoint</span>
            <strong>/api/network/ping</strong>
          </div>

          <div className="monitor-detail-row">
            <span>Check Interval</span>
            <strong>3 seconds</strong>
          </div>

          <div className="monitor-detail-row">
            <span>Protocol</span>
            <strong>HTTP</strong>
          </div>

          <div className="monitor-detail-row">
            <span>Latest Error</span>
            <strong>{error || 'None'}</strong>
          </div>
        </div>
      </div>
    </section>
  )
}

export default InternetMonitor
