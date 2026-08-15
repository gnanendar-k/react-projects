import type { BoardState, History } from '../types'
import { addDaysKey, todayKey } from '../utils/dates'

function mulberry32(seed: number): () => number {
  let state = seed
  return () => {
    state |= 0
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Reference board: 5 habits with seeded history; Exercise has a live streak. */
export function buildSeedState(): BoardState {
  const habits = [
    { id: 'h-exercise', name: 'Exercise', color: '#10b981' },
    { id: 'h-read', name: 'Read 20 min', color: '#0ea5e9' },
    { id: 'h-code', name: 'Code', color: '#8b5cf6' },
    { id: 'h-hydrate', name: 'Hydrate', color: '#f59e0b' },
    { id: 'h-sleep', name: 'Sleep early', color: '#ec4899' },
  ]

  const rand = mulberry32(42)
  const today = todayKey()
  const history: History = {}

  for (const habit of habits) {
    const dates: string[] = []
    for (let back = 120; back >= 1; back -= 1) {
      if (rand() < 0.62) dates.push(addDaysKey(today, -back))
    }
    history[habit.id] = dates
  }

  const exercise = history['h-exercise'].filter((date) => date <= addDaysKey(today, -10))
  for (let back = 9; back >= 0; back -= 1) exercise.push(addDaysKey(today, -back))
  history['h-exercise'] = exercise

  return { habits, history }
}
