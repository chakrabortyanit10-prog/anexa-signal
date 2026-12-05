
import useNetworkMeasurement from '../../hooks/useNetworkMeasurement'
import useDownloadSpeed from '../../hooks/useDownloadSpeed'
import useUploadSpeed from '../../hooks/useUploadSpeed'
import './Overview.css'

function Overview() {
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

  const isLoading =
    latencyLoading || downloadLoading || uploadLoading

  const formatTime = (date) => {
    if (!date) return 'Not measured'

    return date.toLocaleTimeString()
  }

  return (
    <section className="overview">
      <div className="overview-heading">
        <div>
          <h2>Network Overview</h2>
          <p>
            Real-time visibility into your network performance.
          </p>
        </div>
      </div>

      {/* Metric Cards */}

      <div className="metrics-grid">
        <div className="metric-card">
          <div className="metric-card-header">
            <span className="metric-label">
              Connection Status
            </span>
          </div>

          <div className="metric-value">
            {isLoading ? 'Testing...' : 'Ready'}
          </div>

          <div className="metric-description">
            Measurement system status
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-card-header">
            <span className="metric-label">
              Latency
            </span>
          </div>

          <div className="metric-value">
            {latency !== null
              ? `${latency} ms`
              : '--'}
          </div>

          <div className="metric-description">
            HTTP response time
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-card-header">
            <span className="metric-label">
              Download Speed
            </span>
          </div>

          <div className="metric-value">
            {downloadSpeed !== null
              ? `${downloadSpeed} Mbps`
              : '--'}
          </div>

          <div className="metric-description">
            Local test-server throughput
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-card-header">
            <span className="metric-label">
              Upload Speed
            </span>
          </div>

          <div className="metric-value">
            {uploadSpeed !== null
              ? `${uploadSpeed} Mbps`
              : '--'}
          </div>

          <div className="metric-description">
            Local test-server throughput
          </div>
        </div>
      </div>

      {/* Network Activity */}

      <div className="overview-panels">
        <div className="overview-panel network-activity">
          <div className="panel-header">
            <div>
              <h3>Network Activity</h3>
              <p>
                Run individual performance measurements.
              </p>
            </div>
          </div>

          <div className="measurement-actions">
            <button
              className="measurement-button"
              onClick={measureLatency}
              disabled={latencyLoading}
            >
              {latencyLoading
                ? 'Measuring Latency...'
                : 'Measure Latency'}
            </button>

            <button
              className="measurement-button"
              onClick={measureDownload}
              disabled={downloadLoading}
            >
              {downloadLoading
                ? 'Testing Download...'
                : 'Test Download Speed'}
            </button>

            <button
              className="measurement-button"
              onClick={measureUpload}
              disabled={uploadLoading}
            >
              {uploadLoading
                ? 'Testing Upload...'
                : 'Test Upload Speed'}
            </button>
          </div>

          <div className="measurement-status">
            {latencyError && (
              <p className="measurement-error">
                Latency: {latencyError}
              </p>
            )}

            {downloadError && (
              <p className="measurement-error">
                Download: {downloadError}
              </p>
            )}

            {uploadError && (
              <p className="measurement-error">
                Upload: {uploadError}
              </p>
            )}
          </div>
        </div>

        {/* Network Summary */}

        <div className="overview-panel network-summary">
          <div className="panel-header">
            <div>
              <h3>Network Summary</h3>
              <p>
                Latest measurement information.
              </p>
            </div>
          </div>

          <div className="summary-list">
            <div className="summary-item">
              <span>Latency</span>
              <span>
                {latency !== null
                  ? `${latency} ms`
                  : 'Unavailable'}
              </span>
            </div>

            <div className="summary-item">
              <span>Last Latency Test</span>
              <span>
                {formatTime(latencyLastMeasuredAt)}
              </span>
            </div>

            <div className="summary-item">
              <span>Download</span>
              <span>
                {downloadSpeed !== null
                  ? `${downloadSpeed} Mbps`
                  : 'Unavailable'}
              </span>
            </div>

            <div className="summary-item">
              <span>Last Download Test</span>
              <span>
                {formatTime(downloadLastMeasuredAt)}
              </span>
            </div>

            <div className="summary-item">
              <span>Upload</span>
              <span>
                {uploadSpeed !== null
                  ? `${uploadSpeed} Mbps`
                  : 'Unavailable'}
              </span>
            </div>

            <div className="summary-item">
              <span>Last Upload Test</span>
              <span>
                {formatTime(uploadLastMeasuredAt)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Overview
