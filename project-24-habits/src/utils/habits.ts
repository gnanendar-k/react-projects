import type { History } from '../types'
import { addDaysKey, todayKey, weekdayOf } from './dates'

export function isCompleted(history: History, habitId: string, date: string): boolean {
  return history[habitId]?.includes(date) ?? false
}

/** Toggle a completion for a habit on a date; returned history is immutable. */
export function toggleCompletion(
  history: History,
  habitId: string,
  date: string,
): History {
  const current = history[habitId] ?? []
  if (isCompleted(history, habitId, date)) {
    return { ...history, [habitId]: current.filter((item) => item !== date) }
  }
  return { ...history, [habitId]: [...current, date].sort() }
}

/** Sorted completion dates for a habit. */
export function completionsFor(history: History, habitId: string): string[] {
  return [...(history[habitId] ?? [])].sort()
}

/** Consecutive completed days ending today (or yesterday if today is not yet marked). */
export function currentStreak(history: History, habitId: string, today: string = todayKey()): number {
  let cursor = isCompleted(history, habitId, today) ? today : addDaysKey(today, -1)
  let streak = 0
  while (isCompleted(history, habitId, cursor)) {
    streak += 1
    cursor = addDaysKey(cursor, -1)
  }
  return streak
}

export function longestStreak(history: History, habitId: string): number {
  const dates = completionsFor(history, habitId)
  let max = 0
  let run = 0
  let prev: string | null = null
  for (const date of dates) {
    run = prev !== null && addDaysKey(prev, 1) === date ? run + 1 : 1
    if (run > max) max = run
    prev = date
  }
  return max
}

export function totalCompletions(history: History, habitId: string): number {
  return history[habitId]?.length ?? 0
}

/** Fraction of the last `days` days (inclusive of today) that were completed. */
export function completionRate(
  history: History,
  habitId: string,
  days: number,
  today: string = todayKey(),
): number {
  if (days <= 0) return 0
  let done = 0
  for (let back = 0; back < days; back += 1) {
    if (isCompleted(history, habitId, addDaysKey(today, -back))) done += 1
  }
  return done / days
}

/** Last `weeks` weeks of dates, oldest first. */
export function heatmapDates(today: string, weeks: number): string[] {
  const count = weeks * 7
  return Array.from({ length: count }, (_, index) => addDaysKey(today, -(count - 1 - index)))
}

/**
 * GitHub-style grid: columns of 7 rows (Sun..Sat) padded with nulls so the
 * grid starts on a Sunday and every column is exactly 7 rows, with the final
 * column always ending on `today`'s weekday.
 */
export function heatmapGrid(today: string, weeks: number): (string | null)[][] {
  const dates = heatmapDates(today, weeks)
  const lead = weekdayOf(dates[0])
  const totalCells = Math.ceil((dates.length + lead) / 7) * 7
  const padded: (string | null)[] = [
    ...Array(lead).fill(null),
    ...dates,
    ...Array(totalCells - lead - dates.length).fill(null),
  ]
  const columns: (string | null)[][] = []
  for (let index = 0; index < padded.length; index += 7) {
    columns.push(padded.slice(index, index + 7))
  }
  return columns
}

/** Number of completions (across all habits) per date within a window. */
export function dailyCounts(
  history: History,
  from: string,
  to: string,
): Map<string, number> {
  const counts = new Map<string, number>()
  for (const dates of Object.values(history)) {
    for (const date of dates) {
      if (date >= from && date <= to) {
        counts.set(date, (counts.get(date) ?? 0) + 1)
      }
    }
  }
  return counts
}

/** 0..4 heat intensity based on how many habits completed that day. */
export function levelForCount(count: number): number {
  if (count <= 0) return 0
  if (count <= 2) return 1
  if (count <= 4) return 2
  if (count <= 6) return 3
  return 4
}

export interface SummaryStats {
  habitCount: number
  completedToday: number
  topStreak: number
}

export function summaryStats(
  history: History,
  habitIds: string[],
  today: string = todayKey(),
): SummaryStats {
  let completedToday = 0
  let topStreak = 0
  for (const habitId of habitIds) {
    if (isCompleted(history, habitId, today)) completedToday += 1
    const streak = currentStreak(history, habitId, today)
    if (streak > topStreak) topStreak = streak
  }
  return { habitCount: habitIds.length, completedToday, topStreak }
}
