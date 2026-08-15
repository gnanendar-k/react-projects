import { useCallback, useEffect, useRef, useState } from 'react'
import type { AsyncStatus, City } from '../types'
import { searchCities } from '../services/weatherApi'
import { isAbortError } from '../utils/weather'

/**
 * City search hook. Aborts the previous request when a new search starts,
 * so out-of-order responses can never overwrite newer results.
 */
export function useCitySearch() {
  const [results, setResults] = useState<City[]>([])
  const [status, setStatus] = useState<AsyncStatus>('idle')
  const abortRef = useRef<AbortController | null>(null)

  useEffect(() => {
    return () => abortRef.current?.abort()
  }, [])

  const search = useCallback((query: string) => {
    abortRef.current?.abort()
    const controller = new AbortController()
    abortRef.current = controller

    setStatus('loading')
    setResults([])

    searchCities(query, controller.signal)
      .then((cities) => {
        setResults(cities)
        setStatus('success')
      })
      .catch((error: unknown) => {
        if (isAbortError(error)) return
        setResults([])
        setStatus('error')
      })
  }, [])

  return { results, status, search }
}
