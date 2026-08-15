export const MONTHS = [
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

export const MONTHS_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
]

function pad2(value: number): string {
  return String(value).padStart(2, '0')
}

/** YYYY-MM-DD key from a UTC date. */
export function dateKey(date: Date): string {
  return `${date.getUTCFullYear()}-${pad2(date.getUTCMonth() + 1)}-${pad2(date.getUTCDate())}`
}

export function todayKey(): string {
  return dateKey(new Date())
}

export function toUtcMs(key: string): number {
  const [year, month, day] = key.split('-').map(Number)
  return Date.UTC(year, month - 1, day)
}

export function addDaysKey(key: string, days: number): string {
  return dateKey(new Date(toUtcMs(key) + days * 86_400_000))
}

/** Sunday-based weekday index (0 = Sun, 6 = Sat). */
export function weekdayOf(key: string): number {
  return new Date(toUtcMs(key)).getUTCDay()
}

/** The Sunday on or before the given date. */
export function startOfWeekKey(key: string): string {
  return addDaysKey(key, -weekdayOf(key))
}

export function formatShort(key: string): string {
  const [, month, day] = key.split('-').map(Number)
  return `${MONTHS_SHORT[month - 1]} ${day}`
}

export function isBefore(a: string, b: string): boolean {
  return a < b
}

export function isSameKey(a: string, b: string): boolean {
  return a === b
}
