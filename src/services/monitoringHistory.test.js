
import {
  afterEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest'

import {
  addHistoryRecord,
  getHistoryRecords,
  subscribeToHistory,
  clearHistoryRecords,
  getHistoryCount,
  getHistorySummary,
} from './monitoringHistory'

function createRecord(overrides = {}) {
  return {
    category: 'Network Performance',
    event: 'Latency',
    status: 'success',
    value: 25,
    unit: 'ms',
    details: null,
    ...overrides,
  }
}

describe('Monitoring History Service', () => {
  afterEach(() => {
    clearHistoryRecords()
    vi.restoreAllMocks()
  })

  it('adds and retrieves a history record', () => {
    const record = addHistoryRecord(createRecord())

    const history = getHistoryRecords()

    expect(history).toHaveLength(1)
    expect(history[0].id).toBe(record.id)
    expect(history[0].category).toBe('Network Performance')
    expect(history[0].event).toBe('Latency')
    expect(history[0].value).toBe(25)
    expect(history[0].timestamp).toBeInstanceOf(Date)
  })

  it('returns a copy of history records', () => {
    addHistoryRecord(createRecord())

    const history = getHistoryRecords()

    history.pop()

    expect(getHistoryCount()).toBe(1)
  })

  it('notifies subscribers when a record is added', () => {
    const listener = vi.fn()

    const unsubscribe = subscribeToHistory(listener)

    addHistoryRecord(createRecord())

    expect(listener).toHaveBeenCalledTimes(1)
    expect(listener.mock.calls[0][0]).toHaveLength(1)

    unsubscribe()
  })

  it('stops notifying after a subscriber unsubscribes', () => {
    const listener = vi.fn()

    const unsubscribe = subscribeToHistory(listener)

    unsubscribe()

    addHistoryRecord(createRecord())

    expect(listener).not.toHaveBeenCalled()
  })

  it('limits history to 200 records', () => {
    for (let index = 0; index < 205; index += 1) {
      addHistoryRecord(
        createRecord({
          value: index,
        })
      )
    }

    expect(getHistoryCount()).toBe(200)

    const history = getHistoryRecords()

    expect(history[0].value).toBe(204)
    expect(history[199].value).toBe(5)
  })

  it('clears all history records', () => {
    addHistoryRecord(createRecord())
    addHistoryRecord(createRecord())

    clearHistoryRecords()

    expect(getHistoryRecords()).toHaveLength(0)
    expect(getHistoryCount()).toBe(0)
  })

  it('returns a correct category summary', () => {
    addHistoryRecord(
      createRecord({
        category: 'Network Performance',
        status: 'success',
      })
    )

    addHistoryRecord(
      createRecord({
        category: 'Internet Monitor',
        status: 'failed',
      })
    )

    addHistoryRecord(
      createRecord({
        category: 'Connection Diagnostics',
        status: 'success',
      })
    )

    const summary = getHistorySummary()

    expect(summary).toEqual({
      total: 3,
      successful: 2,
      failed: 1,
      monitoring: 1,
      performance: 1,
      diagnostics: 1,
    })
  })

  it('rejects records with missing required fields', () => {
    expect(() => {
      addHistoryRecord({
        category: 'Network Performance',
        status: 'success',
      })
    }).toThrow(
      'Category, event and status are required.'
    )
  })

  it('rejects non-finite measurement values', () => {
    expect(() => {
      addHistoryRecord(
        createRecord({
          value: Infinity,
        })
      )
    }).toThrow(
      'History value must be a finite number or null.'
    )
  })

  it('rejects invalid subscribers', () => {
    expect(() => {
      subscribeToHistory(null)
    }).toThrow(
      'History listener must be a function.'
    )
  })
})
