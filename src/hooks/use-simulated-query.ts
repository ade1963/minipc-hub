import { useState, useEffect, useCallback } from 'react'
import { useUIStore } from '@/store/ui-store'

interface QueryResult<T> {
  data: T | null
  isLoading: boolean
  error: string | null
  refetch: () => void
}

export function useSimulatedQuery<T>(
  fetcher: () => T,
  deps: unknown[] = []
): QueryResult<T> {
  const [data, setData] = useState<T | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const simulatedLatency = useUIStore((s) => s.simulatedLatency)
  const simulateErrors = useUIStore((s) => s.simulateErrors)

  const fetch = useCallback(() => {
    setIsLoading(true)
    setError(null)
    setData(null)

    const delay = simulatedLatency + Math.random() * 200
    const timer = setTimeout(() => {
      if (simulateErrors && Math.random() < 0.3) {
        setError('Simulated network error. Try again.')
        setIsLoading(false)
        return
      }
      try {
        const result = fetcher()
        setData(result)
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Unknown error')
      }
      setIsLoading(false)
    }, delay)

    return () => clearTimeout(timer)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [simulatedLatency, simulateErrors, ...deps])

  useEffect(() => {
    const cleanup = fetch()
    return cleanup
  }, [fetch])

  return { data, isLoading, error, refetch: fetch }
}
