import type { FocusLog, Phase, Settings } from '../types'

export function phaseDurationSeconds(phase: Phase, settings: Settings): number {
  const minutes = phase === 'work' ? settings.workMinutes : phase === 'short' ? settings.shortBreak : settings.longBreak
  return minutes * 60
}

/** Work completes -> short break, unless a full cycle elapsed -> long break. */
export function nextPhase(phase: Phase, completedInCycle: number, settings: Settings): Phase {
  if (phase === 'work') {
    return completedInCycle > 0 && completedInCycle % settings.longEvery === 0 ? 'long' : 'short'
  }
  return 'work'
}

export function phaseLabel(phase: Phase): string {
  return phase === 'work' ? 'Focus' : phase === 'short' ? 'Short break' : 'Long break'
}

/** "25:07" */
export function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds))
  const m = Math.floor(safe / 60)
  const s = safe % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

/** "1h 25m" | "40m" */
export function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60)
  const m = Math.round(minutes % 60)
  if (h === 0) return `${m}m`
  return `${h}h ${m}m`
}

export function recordDay(
  log: FocusLog,
  date: string,
  focusMinutes: number,
  pomodoros: number,
): FocusLog {
  const prev = log[date] ?? { focusMinutes: 0, pomodoros: 0 }
  return {
    ...log,
    [date]: {
      focusMinutes: prev.focusMinutes + focusMinutes,
      pomodoros: prev.pomodoros + pomodoros,
    },
  }
}

export function totalFocusMinutes(log: FocusLog): number {
  return Object.values(log).reduce((sum, day) => sum + day.focusMinutes, 0)
}

export function totalPomodoros(log: FocusLog): number {
  return Object.values(log).reduce((sum, day) => sum + day.pomodoros, 0)
}

/**
 * Consecutive days ending today (or yesterday, if today has no focus yet)
 * with at least one minute of focus.
 */
export function focusStreak(log: FocusLog, today: string): number {
  const has = (key: string) => (log[key]?.focusMinutes ?? 0) > 0
  let cursor = has(today) ? today : addDays(today, -1)
  let streak = 0
  while (has(cursor)) {
    streak += 1
    cursor = addDays(cursor, -1)
  }
  return streak
}

function addDays(key: string, days: number): string {
  return new Date(Date.parse(`${key}T00:00:00Z`) + days * 86_400_000).toISOString().slice(0, 10)
}

/** The single day with the most focus minutes; null when empty. */
export function bestDay(log: FocusLog): { date: string; focusMinutes: number } | null {
  let best: { date: string; focusMinutes: number } | null = null
  for (const [date, day] of Object.entries(log)) {
    if (!best || day.focusMinutes > best.focusMinutes) best = { date, focusMinutes: day.focusMinutes }
  }
  return best
}

/** Last `days` days (oldest first) including today, with a short axis label. */
export function chartData(log: FocusLog, today: string, days: number): { date: string; minutes: number; label: string }[] {
  const out: { date: string; minutes: number; label: string }[] = []
  const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
  for (let offset = days - 1; offset >= 0; offset -= 1) {
    const date = addDays(today, -offset)
    out.push({ date, minutes: log[date]?.focusMinutes ?? 0, label: WEEKDAYS[weekday(date)] })
  }
  return out
}

function weekday(key: string): number {
  return new Date(`${key}T00:00:00Z`).getUTCDay()
}
