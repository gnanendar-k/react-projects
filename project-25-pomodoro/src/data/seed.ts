import type { FocusLog } from '../types'
import { addDaysKey, todayKey } from '../utils/dates'

function mulberry32(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Deterministic 14-day history (excluding today) with a forced 3-day streak. */
export function buildSeedLog(): FocusLog {
  const rand = mulberry32(7)
  const today = todayKey()
  const log: FocusLog = {}
  for (let back = 14; back >= 1; back -= 1) {
    const date = addDaysKey(today, -back)
    const p = rand()
    if (p < 0.75) {
      log[date] = { focusMinutes: 50 + Math.floor(rand() * 4) * 25, pomodoros: 2 + Math.floor(rand() * 3) }
    }
  }
  const streak1 = addDaysKey(today, -1)
  const streak2 = addDaysKey(today, -2)
  const streak3 = addDaysKey(today, -3)
  log[streak1] = { focusMinutes: 100, pomodoros: 4 }
  log[streak2] = { focusMinutes: 75, pomodoros: 3 }
  log[streak3] = { focusMinutes: 125, pomodoros: 5 }
  return log
}
