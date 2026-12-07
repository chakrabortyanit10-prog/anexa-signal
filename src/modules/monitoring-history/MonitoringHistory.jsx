
import { useEffect, useState } from 'react'

import {
  getHistoryRecords,
  subscribeToHistory,
} from '../../services/monitoringHistory'

import './MonitoringHistory.css'

function MonitoringHistory() {
  const [records, setRecords] = useState(
    () => getHistoryRecords()
  )

  useEffect(() => {
    const unsubscribe = subscribeToHistory(
      (updatedRecords) => {
        setRecords(updatedRecords)
      }
    )

    return unsubscribe
  }, [])

  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleString()
  }

  return (
    <section className="monitoring-history">
      <div className="monitoring-history-heading">
        <div>
          <h2>Monitoring History</h2>
          <p>
            View your recent network measurements.
          </p>
        </div>

        <div className="history-count">
          {records.length} Records
        </div>
      </div>

      <div className="history-panel">
        <div className="history-panel-header">
          <h3>Recent Measurements</h3>
          <p>
            Successful and failed measurement records.
          </p>
        </div>

        {records.length === 0 ? (
          <div className="history-empty">
            <h3>No History Available</h3>
            <p>
              Your network measurements will appear here.
            </p>
          </div>
        ) : (
          <div className="history-table-wrapper">
            <table className="history-table">
              <thead>
                <tr>
                  <th>Event</th>
                  <th>Category</th>
                  <th>Value</th>
                  <th>Status</th>
                  <th>Date & Time</th>
                </tr>
              </thead>

              <tbody>
                {records.map((record) => (
                  <tr key={record.id}>
                    <td>{record.event}</td>
                    <td>{record.category}</td>
                    <td>
                      {record.value !== null
                        ? `${record.value} ${record.unit ?? ''}`
                        : '--'}
                    </td>
                    <td>
                      <span
                        className={`history-status ${record.status}`}
                      >
                        {record.status}
                      </span>
                    </td>
                    <td>
                      {formatTime(record.timestamp)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  )
}

export default MonitoringHistory
