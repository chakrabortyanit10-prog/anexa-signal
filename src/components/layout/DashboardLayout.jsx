
import { useState } from 'react'

import Sidebar from './Sidebar'
import DashboardHeader from './DashboardHeader'

import Overview from '../../modules/overview/Overview'
import InternetMonitor from '../../modules/internet-monitor/InternetMonitor'
import NetworkPerformance from '../../modules/network-performance/NetworkPerformance'
import NetworkInformation from '../../modules/network-information/NetworkInformation'
import ConnectionDiagnostics from '../../modules/connection-diagnostics/ConnectionDiagnostics'
import MonitoringHistory from '../../modules/monitoring-history/MonitoringHistory'

import './DashboardLayout.css'

function DashboardLayout() {
  const [activePage, setActivePage] = useState('Overview')

  const renderPage = () => {
    switch (activePage) {
      case 'Internet Monitor':
        return <InternetMonitor />

      case 'Network Performance':
        return <NetworkPerformance />

      case 'Network Information':
        return <NetworkInformation />

      case 'Connection Diagnostics':
        return <ConnectionDiagnostics />

      case 'Monitoring History':
        return <MonitoringHistory />

      case 'Overview':
      default:
        return <Overview />
    }
  }

  return (
    <div className="dashboard-layout">
      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
      />

      <main className="dashboard-content">
        <DashboardHeader />
        {renderPage()}
      </main>
    </div>
  )
}

export default DashboardLayout
