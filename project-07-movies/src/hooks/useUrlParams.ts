import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * Treats the browser URL's query string as application state.
 *
 * - `params` mirrors `window.location.search` and follows back/forward
 *   navigation via `popstate`.
 * - `updateParams(fn, replace?)` pushes (or replaces) a history entry and
 *   re-renders. `replace=true` is for high-frequency changes like typing,
 *   so the history stack doesn't fill with keystrokes.
 *
 * Side effects (history calls) are deliberately performed outside React
 * state updaters, so StrictMode's double-invocation can't duplicate them.
 */
export function useUrlParams() {
  const [params, setParams] = useState(
    () => new URLSearchParams(window.location.search),
  )
  const paramsRef = useRef(params)

  useEffect(() => {
    const handlePopState = () => {
      const next = new URLSearchParams(window.location.search)
      paramsRef.current = next
      setParams(next)
    }
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  const updateParams = useCallback(
    (updater: (current: URLSearchParams) => URLSearchParams, replace = false) => {
      const next = updater(new URLSearchParams(paramsRef.current))
      const search = next.toString()
      const url = search
        ? `${window.location.pathname}?${search}`
        : window.location.pathname
      if (replace) window.history.replaceState(null, '', url)
      else window.history.pushState(null, '', url)
      paramsRef.current = next
      setParams(next)
    },
    [],
  )

  const setParam = useCallback(
    (key: string, value: string, replace = false) => {
      updateParams((current) => {
        const next = new URLSearchParams(current)
        if (value === '') next.delete(key)
        else next.set(key, value)
        return next
      }, replace)
    },
    [updateParams],
  )

  const clearParam = useCallback(
    (key: string, replace = false) => {
      updateParams((current) => {
        const next = new URLSearchParams(current)
        next.delete(key)
        return next
      }, replace)
    },
    [updateParams],
  )

  return { params, updateParams, setParam, clearParam }
}
