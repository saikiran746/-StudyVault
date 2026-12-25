import { useEffect, useState } from 'react'
import { fetchBackendHealth } from '../services/health.service.js'

const CHECKING_STATE = {
  status: 'checking',
  message: 'Checking backend connection...',
}

function isHealthyResponse(data) {
  return Boolean(data && data.success === true && data.status === 'OK')
}

/**
 * Calls GET /api/health and exposes a simple status for the UI:
 * "checking" | "connected" | "disconnected".
 */
export function useBackendHealth() {
  const [health, setHealth] = useState(CHECKING_STATE)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    fetchBackendHealth(controller.signal)
      .then((data) => {
        if (controller.signal.aborted) {
          return
        }

        if (!isHealthyResponse(data)) {
          setHealth({
            status: 'disconnected',
            message: 'The backend returned an unexpected response.',
          })
          return
        }

        setHealth({
          status: 'connected',
          message: data.message || 'StudyVault backend is running',
        })
      })
      .catch(() => {
        if (controller.signal.aborted) {
          return
        }

        setHealth({
          status: 'disconnected',
          message: 'Unable to reach the StudyVault backend.',
        })
      })

    return () => {
      controller.abort()
    }
  }, [attempt])

  const retry = () => {
    setHealth(CHECKING_STATE)
    setAttempt((currentAttempt) => currentAttempt + 1)
  }

  return {
    ...health,
    retry,
  }
}
