import './DashboardHeader.css'

function DashboardHeader() {
  return (
    <header className="dashboard-header">
      <div className="dashboard-header-info">
        <div className="dashboard-header-eyebrow">
          <span className="header-eyebrow-line"></span>
          <span>NETWORK INTELLIGENCE</span>
        </div>

        <div className="dashboard-header-heading">
          <h1>Overview</h1>
        </div>

        <p className="dashboard-header-description">
          Monitor, analyze and understand your internet connection.
        </p>
      </div>

      <div className="dashboard-header-right">
        <div className="monitoring-status">
          <span className="monitoring-status-indicator"></span>

          <div className="monitoring-status-text">
            <span className="monitoring-status-label">MONITORING</span>
            <span className="monitoring-status-value">Idle</span>
          </div>
        </div>
      </div>
    </header>
  )
}

export default DashboardHeader