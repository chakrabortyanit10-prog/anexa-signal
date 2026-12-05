import { useState, useCallback } from 'react'
import { measureUploadSpeed } from '../services/uploadSpeed'

function useUploadSpeed() {
  const [speed, setSpeed] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [lastMeasuredAt, setLastMeasuredAt] = useState(null)

  const runMeasurement = useCallback(async () => {
    setLoading(true)
    setError(null)

    try {
      const result = await measureUploadSpeed()

      setSpeed(result)
      setLastMeasuredAt(new Date())

      return result
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to measure upload speed.'
      )

      return null
    } finally {
      setLoading(false)
    }
  }, [])

  return {
    speed,
    loading,
    error,
    lastMeasuredAt,
    runMeasurement,
  }
}

export default useUploadSpeed