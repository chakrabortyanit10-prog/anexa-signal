
import { useState } from 'react'

import {
  runConnectionDiagnostics,
} from '../../services/connectionDiagnostics'

import {
  addHistoryRecord,
} from '../../services/monitoringHistory'

import './ConnectionDiagnostics.css'

function ConnectionDiagnostics() {
  const [diagnostic, setDiagnostic] = useState(null)
  const [isChecking, setIsChecking] = useState(false)

  const handleRunDiagnostics = async () => {
    if (isChecking) return

    setIsChecking(true)

    try {
      const result = await runConnectionDiagnostics()

      addHistoryRecord({
        category: 'Connection Diagnostics',
        event: 'Backend Connectivity Check',
        status: result.success ? 'success' : 'failed',
        value: Number.isFinite(result.responseTime)
          ? result.responseTime
          : null,
        unit: Number.isFinite(result.responseTime)
          ? 'ms'
          : null,
        details: result.success
          ? `Backend connectivity verified. HTTP ${result.status}.`
          : result.error || 'Backend diagnostic failed.',
      })

      setDiagnostic(result)
    } catch {
      const errorResult = {
        success: false,
        status: null,
        responseTime: null,
        serverStatus: null,
        timestamp: null,
        error: 'An unexpected diagnostic error occurred',
      }

      addHistoryRecord({
        category: 'Connection Diagnostics',
        event: 'Backend Connectivity Check',
        status: 'failed',
        value: null,
        unit: null,
        details: errorResult.error,
      })

      setDiagnostic(errorResult)
    } finally {
      setIsChecking(false)
    }
  }

  const connectionStatus = !diagnostic
    ? 'Not Tested'
    : diagnostic.success
      ? 'Connected'
      : 'Connection Failed'

  return (
    <section className="connection-diagnostics">
      <div className="connection-diagnostics-header">
        <div>
          <span className="connection-diagnostics-eyebrow">
            NETWORK INTELLIGENCE
          </span>

          <h2>Connection Diagnostics</h2>

          <p>
            Test backend connectivity and inspect actual API
            response information.
          </p>
        </div>

        <button
          type="button"
          className="diagnostics-run-button"
          onClick={handleRunDiagnostics}
          disabled={isChecking}
        >
          {isChecking ? 'Running Test...' : 'Run Diagnostics'}
        </button>
      </div>

      <div className="diagnostics-status-panel">
        <div>
          <span className="diagnostics-label">
            Backend Connection
          </span>

          <strong
            className={
              !diagnostic
                ? 'diagnostics-neutral'
                : diagnostic.success
                  ? 'diagnostics-success'
                  : 'diagnostics-error'
            }
          >
            {connectionStatus}
          </strong>
        </div>

        <div>
          <span className="diagnostics-label">
            Diagnostic Status
          </span>

          <strong>
            {!diagnostic
              ? 'Waiting for test'
              : diagnostic.success
                ? 'Passed'
                : 'Failed'}
          </strong>
        </div>
      </div>

      <div className="diagnostics-grid">
        <article className="diagnostics-card">
          <span className="diagnostics-card-label">
            HTTP Status Code
          </span>

          <strong className="diagnostics-card-value">
            {diagnostic?.status ?? '—'}
          </strong>

          <p>Backend API response status</p>
        </article>

        <article className="diagnostics-card">
          <span className="diagnostics-card-label">
            Response Time
          </span>

          <strong className="diagnostics-card-value">
            {diagnostic?.responseTime !== null &&
            diagnostic?.responseTime !== undefined
              ? `${diagnostic.responseTime} ms`
              : '—'}
          </strong>

          <p>Measured API request duration</p>
        </article>

        <article className="diagnostics-card">
          <span className="diagnostics-card-label">
            Server Response
          </span>

          <strong className="diagnostics-card-value">
            {diagnostic?.serverStatus ?? '—'}
          </strong>

          <p>Backend-reported status</p>
        </article>

        <article className="diagnostics-card">
          <span className="diagnostics-card-label">
            Last Diagnostic
          </span>

          <strong className="diagnostics-card-value diagnostics-time">
            {diagnostic?.timestamp
              ? new Date(
                  diagnostic.timestamp
                ).toLocaleTimeString()
              : '—'}
          </strong>

          <p>Backend response timestamp</p>
        </article>
      </div>

      <div className="diagnostics-result-panel">
        <div className="diagnostics-result-heading">
          <h3>Diagnostic Result</h3>

          <span
            className={
              !diagnostic
                ? 'diagnostics-neutral'
                : diagnostic.success
                  ? 'diagnostics-success'
                  : 'diagnostics-error'
            }
          >
            {!diagnostic
              ? 'Not Started'
              : diagnostic.success
                ? 'Successful'
                : 'Unsuccessful'}
          </span>
        </div>

        {!diagnostic ? (
          <p>
            Run diagnostics to check the ANEXA Signal backend
            connection.
          </p>
        ) : diagnostic.success ? (
          <p>
            Backend connectivity verified successfully.
            The server returned a valid response.
          </p>
        ) : (
          <p className="diagnostics-error-message">
            {diagnostic.error}
          </p>
        )}
      </div>

      <div className="diagnostics-notice">
        <strong>Diagnostic Scope</strong>

        <p>
          This test checks connectivity with the configured
          ANEXA Signal backend API. It does not verify general
          internet access, ISP performance, DNS resolution,
          or external website availability.
        </p>
      </div>
    </section>
  )
}

export default ConnectionDiagnostics
