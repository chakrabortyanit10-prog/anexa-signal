
import { useState } from 'react'

import useNetworkMeasurement from '../../hooks/useNetworkMeasurement'
import useDownloadSpeed from '../../hooks/useDownloadSpeed'
import useUploadSpeed from '../../hooks/useUploadSpeed'
import { addHistoryRecord } from '../../services/monitoringHistory'

import './NetworkPerformance.css'

const TREND_CONFIG = [
  {
    type: 'Latency',
    label: 'Latency Trend',
    unit: 'ms',
    description: 'HTTP response time changes',
  },
  {
    type: 'Download',
    label: 'Download Trend',
    unit: 'Mbps',
    description: 'Local download throughput changes',
  },
  {
    type: 'Upload',
    label: 'Upload Trend',
    unit: 'Mbps',
    description: 'Local upload throughput changes',
  },
]

function TrendChart({ config, history }) {
  const entries = history
    .filter((entry) => entry.type === config.type)
    .slice(0, 10)
    .reverse()

  const values = entries.map((entry) => entry.value)
  const hasEnoughData = values.length >= 2
  const minValue = values.length ? Math.min(...values) : 0
  const maxValue = values.length ? Math.max(...values) : 0
  const range = maxValue - minValue || 1

  const points = values.map((value, index) => {
    const x =
      values.length === 1
        ? 300
        : 30 + (index / (values.length - 1)) * 540

    const y = 140 - ((value - minValue) / range) * 110

    return {
      x,
      y,
      value,
      entry: entries[index],
    }
  })

  const linePoints = points
    .map((point) => `${point.x},${point.y}`)
    .join(' ')

  const latestValue =
    values.length > 0 ? values[values.length - 1] : null

  return (
    <div className="performance-trend-card">
      <div className="performance-trend-header">
        <div>
          <h3>{config.label}</h3>
          <p>{config.description}</p>
        </div>

        <strong>
          {latestValue !== null
            ? `${latestValue} ${config.unit}`
            : '--'}
        </strong>
      </div>

      {hasEnoughData ? (
        <>
          <div className="performance-chart-container">
            <svg
              className="performance-trend-chart"
              viewBox="0 0 600 170"
              role="img"
              aria-label={`${config.label} based on ${values.length} actual measurements`}
            >
              {[30, 85, 140].map((y) => (
                <line
                  key={y}
                  x1="30"
                  y1={y}
                  x2="570"
                  y2={y}
                  className="performance-chart-gridline"
                />
              ))}

              <polyline
                points={linePoints}
                className="performance-chart-line"
              />

              {points.map((point) => (
                <circle
                  key={point.entry.id}
                  cx={point.x}
                  cy={point.y}
                  r="5"
                  className="performance-chart-point"
                >
                  <title>
                    {point.value} {config.unit} —{' '}
                    {point.entry.timestamp.toLocaleString()}
                  </title>
                </circle>
              ))}
            </svg>
          </div>

          <div className="performance-chart-footer">
            <span>
              {entries[0].timestamp.toLocaleTimeString()}
            </span>

            <span>
              {entries[entries.length - 1].timestamp.toLocaleTimeString()}
            </span>
          </div>
        </>
      ) : (
        <div className="performance-trend-empty">
          <p>Insufficient measurement data</p>
          <span>
            Run at least 2 successful {config.type.toLowerCase()}{' '}
            tests to generate a trend.
          </span>
        </div>
      )}

      <div className="performance-trend-stats">
        <div>
          <span>Measurements</span>
          <strong>{values.length}</strong>
        </div>

        <div>
          <span>Lowest</span>
          <strong>
            {values.length > 0
              ? `${minValue} ${config.unit}`
              : '--'}
          </strong>
        </div>

        <div>
          <span>Highest</span>
          <strong>
            {values.length > 0
              ? `${maxValue} ${config.unit}`
              : '--'}
          </strong>
        </div>
      </div>
    </div>
  )
}

function NetworkPerformance() {
  const [history, setHistory] = useState([])

  const {
    latency,
    loading: latencyLoading,
    error: latencyError,
    lastMeasuredAt: latencyLastMeasuredAt,
    runMeasurement: measureLatency,
  } = useNetworkMeasurement()

  const {
    speed: downloadSpeed,
    loading: downloadLoading,
    error: downloadError,
    lastMeasuredAt: downloadLastMeasuredAt,
    runMeasurement: measureDownload,
  } = useDownloadSpeed()

  const {
    speed: uploadSpeed,
    loading: uploadLoading,
    error: uploadError,
    lastMeasuredAt: uploadLastMeasuredAt,
    runMeasurement: measureUpload,
  } = useUploadSpeed()

  const formatTime = (date) => {
    if (!date) return 'Not measured'
    return date.toLocaleTimeString()
  }

  const runAndRecord = async (type, unit, action) => {
    const result = await action()

    if (
      result === null ||
      result === undefined ||
      !Number.isFinite(result)
    ) {
      return
    }

    const entry = {
      id: `${Date.now()}-${Math.random()}`,
      type,
      value: result,
      unit,
      timestamp: new Date(),
    }

    addHistoryRecord({
      category: 'Network Performance',
      event: type,
      status: 'success',
      value: result,
      unit,
      details:
        type === 'Latency'
          ? 'HTTP endpoint response time.'
          : 'Throughput measured against the configured local test server; not verified ISP speed.',
    })

    setHistory((previous) =>
      [entry, ...previous].slice(0, 50)
    )
  }

  const measurements = [
    {
      label: 'Latency',
      value: latency !== null ? `${latency} ms` : '--',
      description: 'HTTP response time',
      lastMeasured: formatTime(latencyLastMeasuredAt),
      loading: latencyLoading,
      error: latencyError,
      action: () => runAndRecord('Latency', 'ms', measureLatency),
      buttonLabel: 'Test Latency',
    },
    {
      label: 'Download Speed',
      value:
        downloadSpeed !== null
          ? `${downloadSpeed} Mbps`
          : '--',
      description: 'Local test-server throughput',
      lastMeasured: formatTime(downloadLastMeasuredAt),
      loading: downloadLoading,
      error: downloadError,
      action: () => runAndRecord('Download', 'Mbps', measureDownload),
      buttonLabel: 'Test Download',
    },
    {
      label: 'Upload Speed',
      value:
        uploadSpeed !== null
          ? `${uploadSpeed} Mbps`
          : '--',
      description: 'Local test-server throughput',
      lastMeasured: formatTime(uploadLastMeasuredAt),
      loading: uploadLoading,
      error: uploadError,
      action: () => runAndRecord('Upload', 'Mbps', measureUpload),
      buttonLabel: 'Test Upload',
    },
  ]

  return (
    <section className="network-performance">
      <div className="performance-header">
        <div>
          <span className="performance-eyebrow">
            NETWORK INTELLIGENCE
          </span>
          <h2>Network Performance</h2>
          <p>
            Analyze connection response time and transfer performance.
          </p>
        </div>
      </div>

      <div className="performance-metrics-grid">
        {measurements.map((item) => (
          <div
            className="performance-metric-card"
            key={item.label}
          >
            <div className="performance-card-header">
              <span className="performance-metric-label">
                {item.label}
              </span>
            </div>

            <strong className="performance-metric-value">
              {item.value}
            </strong>

            <span className="performance-metric-description">
              {item.description}
            </span>

            <span className="performance-last-measured">
              Last test: {item.lastMeasured}
            </span>

            <button
              className="performance-button"
              type="button"
              onClick={item.action}
              disabled={item.loading}
            >
              {item.loading
                ? 'Measuring...'
                : item.buttonLabel}
            </button>

            {item.error && (
              <p className="performance-error">
                {item.error}
              </p>
            )}
          </div>
        ))}
      </div>

      <div className="performance-details-grid">
        <div className="performance-panel">
          <div className="performance-panel-header">
            <h3>Measurement Overview</h3>
            <p>Latest available measurement results.</p>
          </div>

          <div className="performance-summary-list">
            <div className="performance-summary-item">
              <span>Latency</span>
              <strong>
                {latency !== null ? `${latency} ms` : 'Unavailable'}
              </strong>
            </div>

            <div className="performance-summary-item">
              <span>Download</span>
              <strong>
                {downloadSpeed !== null
                  ? `${downloadSpeed} Mbps`
                  : 'Unavailable'}
              </strong>
            </div>

            <div className="performance-summary-item">
              <span>Upload</span>
              <strong>
                {uploadSpeed !== null
                  ? `${uploadSpeed} Mbps`
                  : 'Unavailable'}
              </strong>
            </div>
          </div>
        </div>

        <div className="performance-panel">
          <div className="performance-panel-header">
            <h3>Measurement Information</h3>
            <p>Measurement sources and methodology.</p>
          </div>

          <div className="performance-summary-list">
            <div className="performance-summary-item">
              <span>Latency Source</span>
              <strong>HTTP Endpoint</strong>
            </div>

            <div className="performance-summary-item">
              <span>Download Source</span>
              <strong>Local Test Server</strong>
            </div>

            <div className="performance-summary-item">
              <span>Upload Source</span>
              <strong>Local Test Server</strong>
            </div>
          </div>
        </div>
      </div>

      <div className="performance-panel">
        <div className="performance-panel-header">
          <h3>Performance Trends</h3>
          <p>
            Trends calculated from recent successful measurements.
          </p>
        </div>

        <div className="performance-trends-grid">
          {TREND_CONFIG.map((config) => (
            <TrendChart
              key={config.type}
              config={config}
              history={history}
            />
          ))}
        </div>
      </div>

      <div className="performance-panel">
        <div className="performance-panel-header">
          <h3>Measurement History</h3>
          <p>
            Recent successful measurements from this session.
          </p>
        </div>

        {history.length === 0 ? (
          <div className="performance-history-empty">
            <p>No measurements recorded yet.</p>
            <span>
              Run a performance test to create your first history entry.
            </span>
          </div>
        ) : (
          <div className="performance-history-list">
            {history.map((entry) => (
              <div
                className="performance-history-row"
                key={entry.id}
              >
                <div className="performance-history-info">
                  <strong>{entry.type}</strong>
                  <span>
                    {entry.timestamp.toLocaleString()}
                  </span>
                </div>

                <strong className="performance-history-value">
                  {entry.value} {entry.unit}
                </strong>
              </div>
            ))}
          </div>
        )}

        <div className="performance-history-footer">
          Showing up to 50 recent successful measurements.
        </div>
      </div>

      <div className="performance-notice">
        <strong>Measurement Notice</strong>
        <p>
          Download and upload results currently represent
          throughput between this browser and the configured
          local test server. They do not represent verified
          ISP internet speeds.
        </p>
      </div>
    </section>
  )
}

export default NetworkPerformance
