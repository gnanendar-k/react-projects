import { useCallback, useEffect, useState } from 'react'
import type { AsyncStatus, Movie } from '../types'
import { searchMovies } from '../services/movieApi'
import { isAbortError } from '../utils/format'

interface SearchState {
  status: AsyncStatus
  data: Movie[] | null
  error: string | null
}

// Simple in-memory request cache: repeated queries skip the network.
const cache = new Map<string, Movie[]>()

/**
 * Server-state hook for the movie search. Caches by query, aborts the
 * in-flight request on query change/unmount, and exposes a reload for retry.
 */
export function useMovieSearch(query: string) {
  const [state, setState] = useState<SearchState>({
    status: 'idle',
    data: null,
    error: null,
  })
  const [reloadKey, setReloadKey] = useState(0)
  const reload = useCallback(() => setReloadKey((key) => key + 1), [])

  useEffect(() => {
    const key = query.trim().toLowerCase()

    if (key === '') {
      setState({ status: 'idle', data: null, error: null })
      return
    }

    const cached = cache.get(key)
    if (cached) {
      setState({ status: 'success', data: cached, error: null })
      return
    }

    const controller = new AbortController()
    let active = true
    setState({ status: 'loading', data: null, error: null })

    searchMovies(key, controller.signal)
      .then((movies) => {
        cache.set(key, movies)
        if (active) setState({ status: 'success', data: movies, error: null })
      })
      .catch((error: unknown) => {
        if (!active || isAbortError(error)) return
        setState({
          status: 'error',
          data: null,
          error:
            error instanceof Error ? error.message : 'Failed to search for movies.',
        })
      })

    return () => {
      active = false
      controller.abort()
    }
  }, [query, reloadKey])

  return { ...state, reload }
}
