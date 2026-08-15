import type { Task, TimeEntry } from '../types'

export function formatDuration(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds))
  const hours = Math.floor(s / 3600)
  const minutes = Math.floor((s % 3600) / 60)
  const seconds = s % 60
  if (hours > 0) return `${hours}h ${String(minutes).padStart(2, '0')}m`
  if (minutes > 0) return `${minutes}m ${String(seconds).padStart(2, '0')}s`
  return `${seconds}s`
}

export function formatClock(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds))
  const hours = Math.floor(s / 3600)
  const minutes = Math.floor((s % 3600) / 60)
  const seconds = s % 60
  return [hours, minutes, seconds].map((n) => String(n).padStart(2, '0')).join(':')
}

export function startOfDay(timestamp: number): number {
  const date = new Date(timestamp)
  date.setHours(0, 0, 0, 0)
  return date.getTime()
}

export function startOfWeek(timestamp: number): number {
  const date = new Date(startOfDay(timestamp))
  const mondayOffset = (date.getDay() + 6) % 7
  date.setDate(date.getDate() - mondayOffset)
  return date.getTime()
}

export function dayOfWeekIndex(timestamp: number): number {
  return (new Date(timestamp).getDay() + 6) % 7
}

export interface RunningInfo {
  startedAt: string
}

/** Completed seconds for a task, plus the live partial of its running interval. */
export function taskSeconds(task: Task, entries: TimeEntry[], now: number): number {
  let total = 0
  for (const entry of entries) {
    if (entry.taskId === task.id) total += entry.seconds
  }
  if (task.runningSince) {
    total += (now - new Date(task.runningSince).getTime()) / 1000
  }
  return Math.floor(total)
}

export function todaySeconds(entries: TimeEntry[], now: number, running: RunningInfo | null): number {
  const today = startOfDay(now)
  let total = 0
  for (const entry of entries) {
    if (startOfDay(new Date(entry.startedAt).getTime()) === today) total += entry.seconds
  }
  if (running && startOfDay(new Date(running.startedAt).getTime()) === today) {
    total += (now - new Date(running.startedAt).getTime()) / 1000
  }
  return Math.floor(total)
}

const WEEKDAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

export interface DayTotal {
  label: string
  seconds: number
  isToday: boolean
}

export function weekTotals(entries: TimeEntry[], now: number, running: RunningInfo | null): DayTotal[] {
  const weekStart = startOfWeek(now)
  const days = WEEKDAY_LABELS.map((label, index) => ({
    label,
    seconds: 0,
    isToday: index === dayOfWeekIndex(now),
  }))

  for (const entry of entries) {
    const timestamp = new Date(entry.startedAt).getTime()
    if (timestamp < weekStart) continue
    days[dayOfWeekIndex(timestamp)].seconds += entry.seconds
  }

  if (running) {
    const timestamp = new Date(running.startedAt).getTime()
    if (timestamp >= weekStart) {
      days[dayOfWeekIndex(timestamp)].seconds += (now - timestamp) / 1000
    }
  }

  return days
}
