import { useEffect, useRef, useState } from 'react'
import type { Phase, Settings } from '../types'
import { nextPhase, phaseDurationSeconds } from '../utils/pomodoro'

export interface TimerState {
  phase: Phase
  secondsLeft: number
  running: boolean
  completed: number
  endsAt: number
}

interface TimerActions {
  state: TimerState
  start: () => void
  pause: () => void
  reset: () => void
  skip: () => void
}

/**
 * Deadline-based countdown: stores an `endsAt` timestamp and recomputes the
 * remaining seconds each tick, so pauses/background throttling never drift.
 * Fires `onPhaseComplete` with the phase that just finished.
 */
export function useTimer(settings: Settings, onPhaseComplete: (phase: Phase) => void): TimerActions {
  const onCompleteRef = useRef(onPhaseComplete)
  useEffect(() => {
    onCompleteRef.current = onPhaseComplete
  }, [onPhaseComplete])

  const [state, setState] = useState<TimerState>(() => ({
    phase: 'work',
    secondsLeft: phaseDurationSeconds('work', settings),
    running: false,
    completed: 0,
    endsAt: 0,
  }))

  useEffect(() => {
    if (!state.running) return
    const id = window.setInterval(() => {
      const left = Math.max(0, Math.round((state.endsAt - Date.now()) / 1000))
      setState((prev) => (prev.running && prev.endsAt === state.endsAt ? { ...prev, secondsLeft: left } : prev))
      if (left <= 0) {
        window.clearInterval(id)
        setState((prev) => {
          const wasWork = prev.phase === 'work'
          const completed = wasWork ? prev.completed + 1 : prev.completed
          const next = nextPhase(prev.phase, completed, settings)
          onCompleteRef.current(prev.phase)
          return {
            phase: next,
            secondsLeft: phaseDurationSeconds(next, settings),
            running: true,
            completed,
            endsAt: Date.now() + phaseDurationSeconds(next, settings) * 1000,
          }
        })
      }
    }, 250)
    return () => window.clearInterval(id)
  }, [state.running, state.endsAt, settings])

  const start = () =>
    setState((prev) =>
      prev.running ? prev : { ...prev, running: true, endsAt: Date.now() + prev.secondsLeft * 1000 },
    )

  const pause = () =>
    setState((prev) =>
      prev.running
        ? {
            ...prev,
            running: false,
            secondsLeft: Math.max(0, Math.round((prev.endsAt - Date.now()) / 1000)),
            endsAt: 0,
          }
        : prev,
    )

  const reset = () =>
    setState((prev) => ({
      ...prev,
      secondsLeft: phaseDurationSeconds(prev.phase, settings),
      running: false,
      endsAt: 0,
    }))

  const skip = () =>
    setState((prev) => {
      const next = nextPhase(prev.phase, prev.completed, settings)
      return {
        phase: next,
        secondsLeft: phaseDurationSeconds(next, settings),
        running: true,
        completed: prev.completed,
        endsAt: Date.now() + phaseDurationSeconds(next, settings) * 1000,
      }
    })

  return { state, start, pause, reset, skip }
}
