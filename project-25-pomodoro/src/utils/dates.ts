const PAD = (n: number) => String(n).padStart(2, '0')

/** UTC date key YYYY-MM-DD for the given instant (ms). */
export function dateKey(ms: number): string {
  const d = new Date(ms)
  return `${d.getUTCFullYear()}-${PAD(d.getUTCMonth() + 1)}-${PAD(d.getUTCDate())}`
}

/** Today's UTC date key. */
export function todayKey(): string {
  return dateKey(Date.now())
}

/** Midnight UTC ms for a date key. */
export function toUtcMs(key: string): number {
  return Date.parse(`${key}T00:00:00Z`)
}

export function addDaysKey(key: string, days: number): string {
  return dateKey(toUtcMs(key) + days * 86_400_000)
}

/** 0 = Sunday .. 6 = Saturday for the UTC day of a date key. */
export function weekdayOf(key: string): number {
  return new Date(`${key}T00:00:00Z`).getUTCDay()
}

const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/** "Aug 13" for a date key. */
export function formatShort(key: string): string {
  const ms = toUtcMs(key)
  const d = new Date(ms)
  return `${MONTHS_SHORT[d.getUTCMonth()]} ${d.getUTCDate()}`
}
