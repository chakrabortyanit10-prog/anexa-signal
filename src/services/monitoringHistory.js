
const MAX_HISTORY_RECORDS = 200

let historyRecords = []
let listeners = new Set()

function notifyListeners() {
  listeners.forEach((listener) => {
    listener([...historyRecords])
  })
}

function createHistoryRecord({
  category,
  event,
  status,
  value = null,
  unit = null,
  details = null,
}) {
  if (!category || !event || !status) {
    throw new Error(
      'Category, event and status are required.'
    )
  }

  if (
    value !== null &&
    !Number.isFinite(value)
  ) {
    throw new Error(
      'History value must be a finite number or null.'
    )
  }

  return {
    id: `${Date.now()}-${Math.random()}`,
    category,
    event,
    status,
    value,
    unit,
    details,
    timestamp: new Date(),
  }
}

export function addHistoryRecord(record) {
  const newRecord = createHistoryRecord(record)

  historyRecords = [
    newRecord,
    ...historyRecords,
  ].slice(0, MAX_HISTORY_RECORDS)

  notifyListeners()

  return newRecord
}

export function getHistoryRecords() {
  return [...historyRecords]
}

export function subscribeToHistory(listener) {
  if (typeof listener !== 'function') {
    throw new Error(
      'History listener must be a function.'
    )
  }

  listeners.add(listener)

  return () => {
    listeners.delete(listener)
  }
}

export function clearHistoryRecords() {
  historyRecords = []

  notifyListeners()
}

export function getHistoryCount() {
  return historyRecords.length
}

export function getHistorySummary() {
  return {
    total: historyRecords.length,

    successful: historyRecords.filter(
      (record) => record.status === 'success'
    ).length,

    failed: historyRecords.filter(
      (record) => record.status === 'failed'
    ).length,

    monitoring: historyRecords.filter(
      (record) => record.category === 'Internet Monitor'
    ).length,

    performance: historyRecords.filter(
      (record) => record.category === 'Network Performance'
    ).length,

    diagnostics: historyRecords.filter(
      (record) => record.category === 'Connection Diagnostics'
    ).length,
  }
}
