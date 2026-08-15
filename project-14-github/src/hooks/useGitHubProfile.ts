import { useEffect, useState } from 'react'
import { fetchProfile, getCachedProfile, setCachedProfile } from '../utils/githubApi'
import type { GitHubProfile, ProfileError } from '../types'

export type ProfileStatus = 'idle' | 'loading' | 'success' | 'error'

interface ProfileState {
  status: ProfileStatus
  profile: GitHubProfile | null
  error: ProfileError | null
}

const INITIAL_STATE: ProfileState = { status: 'idle', profile: null, error: null }

export function useGitHubProfile(username: string, retryKey: number) {
  const [state, setState] = useState<ProfileState>(INITIAL_STATE)

  useEffect(() => {
    const name = username.trim()
    if (name === '') {
      setState(INITIAL_STATE)
      return
    }

    const cached = getCachedProfile(name)
    if (cached) {
      setState({ status: 'success', profile: cached, error: null })
      return
    }

    const controller = new AbortController()
    let active = true
    setState({ status: 'loading', profile: null, error: null })

    fetchProfile(name, controller.signal)
      .then((profile) => {
        if (!active) return
        setCachedProfile(name, profile)
        setState({ status: 'success', profile, error: null })
      })
      .catch((error: ProfileError) => {
        if (!active) return
        setState({ status: 'error', profile: null, error })
      })

    return () => {
      active = false
      controller.abort()
    }
  }, [username, retryKey])

  return state
}
