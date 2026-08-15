import { useCallback, useEffect, useState } from 'react'
import type { Location, Weather } from '../types'
import { fetchWeather } from '../services/weatherApi'
import { isAbortError } from '../utils/weather'

export type WeatherStatus = 'idle' | 'loading' | 'success' | 'error'

interface WeatherState {
  status: WeatherStatus
  data: Weather | null
  error: string | null
}

/**
 * Server-state hook: fetches weather whenever the location changes and
 * aborts the in-flight request on change/unmount (request cancellation).
 */
export function useWeather(location: Location | null) {
  const [state, setState] = useState<WeatherState>({
    status: 'idle',
    data: null,
    error: null,
  })
  const [reloadKey, setReloadKey] = useState(0)

  const reload = useCallback(() => setReloadKey((key) => key + 1), [])

  const latitude = location?.latitude ?? null
  const longitude = location?.longitude ?? null

  useEffect(() => {
    if (latitude === null || longitude === null) {
      setState({ status: 'idle', data: null, error: null })
      return
    }

    const controller = new AbortController()
    let active = true

    setState({ status: 'loading', data: null, error: null })

    fetchWeather(latitude, longitude, controller.signal)
      .then((data) => {
        if (active) setState({ status: 'success', data, error: null })
      })
      .catch((error: unknown) => {
        if (!active || isAbortError(error)) return
        setState({
          status: 'error',
          data: null,
          error:
            error instanceof Error ? error.message : 'Failed to load the weather.',
        })
      })

    return () => {
      active = false
      controller.abort()
    }
  }, [latitude, longitude, reloadKey])

  return { ...state, reload }
}
