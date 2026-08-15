import type { CalendarEvent, Occurrence } from '../types'

export const WEEKDAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
export const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
]

function pad2(value: number): string {
  return String(value).padStart(2, '0')
}

/** Format a UTC Date as an ISO date key (YYYY-MM-DD). */
export function toDateStr(date: Date): string {
  return `${date.getUTCFullYear()}-${pad2(date.getUTCMonth() + 1)}-${pad2(date.getUTCDate())}`
}

export function parseDate(key: string): { year: number; month: number; day: number } {
  const [year, month, day] = key.split('-').map(Number)
  return { year, month, day }
}

export function toUtcMs(key: string): number {
  const { year, month, day } = parseDate(key)
  return Date.UTC(year, month - 1, day)
}

export function addDays(key: string, days: number): string {
  return toDateStr(new Date(toUtcMs(key) + days * 86_400_000))
}

export function addMonths(year: number, month: number, delta: number): { year: number; month: number } {
  const total = year * 12 + (month - 1) + delta
  return { year: Math.floor(total / 12), month: (total % 12) + 1 }
}

export function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate()
}

export function startOfWeek(key: string): string {
  const weekday = new Date(toUtcMs(key)).getUTCDay()
  return addDays(key, -weekday)
}

export function monthLabel(year: number, month: number): string {
  return `${MONTH_NAMES[month - 1]} ${year}`
}

export function isToday(key: string): boolean {
  return key === todayStr()
}

export function todayStr(): string {
  return toDateStr(new Date())
}

export function formatTime(hhmm: string): string {
  const [hours, minutes] = hhmm.split(':').map(Number)
  const suffix = hours >= 12 ? 'PM' : 'AM'
  const display = hours % 12 === 0 ? 12 : hours % 12
  return `${display}:${pad2(minutes)} ${suffix}`
}

export function formatDayName(key: string): string {
  return WEEKDAY_LABELS[new Date(toUtcMs(key)).getUTCDay()]
}

export function formatLongDate(key: string): string {
  const { month, day } = parseDate(key)
  return `${MONTH_NAMES[month - 1]} ${day}`
}

/** 42-cell grid for a month: consecutive dates starting from the month's week start. */
export function monthGrid(year: number, month: number): string[] {
  const first = toDateStr(new Date(Date.UTC(year, month - 1, 1)))
  const start = startOfWeek(first)
  return Array.from({ length: 42 }, (_, index) => addDays(start, index))
}

export function isSameMonth(key: string, year: number, month: number): boolean {
  const { year: y, month: m } = parseDate(key)
  return y === year && m === month
}

/** Minutes since midnight, or null for all-day events. */
function minutesOf(value: string | null): number | null {
  if (value === null) return null
  const [hours, minutes] = value.split(':').map(Number)
  return hours * 60 + minutes
}

/** Do two timed events on the same day overlap? All-day events never overlap timed ones. */
export function overlaps(a: CalendarEvent, b: CalendarEvent): boolean {
  if (a.allDay || b.allDay) return false
  const sa = minutesOf(a.start)
  const ea = minutesOf(a.end)
  const sb = minutesOf(b.start)
  const eb = minutesOf(b.end)
  if (sa === null || ea === null || sb === null || eb === null) return false
  return sa < eb && sb < ea
}

/** Any conflict between the candidate and other events sharing its date (for drag-moves). */
export function conflictsWith(events: CalendarEvent[], candidate: CalendarEvent): boolean {
  return events.some(
    (event) => event.id !== candidate.id && event.date === candidate.date && overlaps(event, candidate),
  )
}

/** Instance dates of one event within a window (weekly recurrence expands it). */
export function instancesForEvent(
  event: CalendarEvent,
  from: string,
  to: string,
): string[] {
  const fromMs = toUtcMs(from)
  const toMs = toUtcMs(to)
  const dates: string[] = []
  if (!event.recurring) {
    const ms = toUtcMs(event.date)
    if (ms >= fromMs && ms <= toMs) dates.push(event.date)
    return dates
  }
  let cursor = startOfWeek(event.date)
  let ms = toUtcMs(cursor)
  const dayOffset = new Date(toUtcMs(event.date)).getUTCDay()
  while (ms <= toMs) {
    const candidate = addDays(cursor, dayOffset)
    const candidateMs = toUtcMs(candidate)
    if (candidateMs >= fromMs && candidateMs <= toMs) dates.push(candidate)
    cursor = addDays(cursor, 7)
    ms = toUtcMs(cursor)
  }
  return dates
}

export function occurrences(events: CalendarEvent[], from: string, to: string): Occurrence[] {
  const out: Occurrence[] = []
  for (const event of events) {
    for (const date of instancesForEvent(event, from, to)) {
      out.push({ event, date })
    }
  }
  return out
}

export function occurrencesOnDay(events: CalendarEvent[], date: string): Occurrence[] {
  return occurrences(events, date, date)
}

/** Move an event (or the series root for recurring events) to a new date, preserving time. */
export function moveEvent(event: CalendarEvent, newDate: string): CalendarEvent {
  return { ...event, date: newDate }
}

/** Agenda ordering: all-day first, then by start time. */
export function sortOccurrences(items: Occurrence[]): Occurrence[] {
  return [...items].sort((a, b) => {
    const dateOrder = a.date.localeCompare(b.date)
    if (dateOrder !== 0) return dateOrder
    if (a.event.allDay !== b.event.allDay) return a.event.allDay ? -1 : 1
    const sa = minutesOf(a.event.start) ?? 0
    const sb = minutesOf(b.event.start) ?? 0
    return sa - sb
  })
}

export function sameDay(a: string, b: string): boolean {
  return a === b
}
