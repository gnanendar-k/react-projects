import { useEffect, useState } from 'react'

export function useLocalStorageState<T>(key: string, initial: T | (() => T)) {
  const [state, setState] = useState<T>(() => {
    const initialValue = typeof initial === 'function' ? (initial as () => T)() : initial
    try {
      const raw = window.localStorage.getItem(key)
      return raw !== null ? (JSON.parse(raw) as T) : initialValue
    } catch {
      return initialValue
    }
  })

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(state))
    } catch {
      /* storage unavailable */
    }
  }, [key, state])

  return [state, setState] as const
}
