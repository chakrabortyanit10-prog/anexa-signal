
import { useState, useCallback } from 'react'
import { measureLatency } from '../services/networkMeasurement'

function useNetworkMeasurement() {
  const [latency, setLatency] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [lastMeasuredAt, setLastMeasuredAt] = useState(null)

  const runMeasurement = useCallback(async () => {
    setLoading(true)
    setError(null)

    try {
      const result = await measureLatency()

      setLatency(result)
      setLastMeasuredAt(new Date())

      return result
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to measure network response.'
      )

      return null
    } finally {
      setLoading(false)
    }
  }, [])

  return {
    latency,
    loading,
    error,
    lastMeasuredAt,
    runMeasurement,
  }
}

export default useNetworkMeasurement
