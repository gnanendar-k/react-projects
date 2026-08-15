export function toUtcMs(dateStr: string): number {
  const [year, month, day] = dateStr.split('-').map(Number)
  return Date.UTC(year, month - 1, day)
}

export function toDateStr(ms: number): string {
  return new Date(ms).toISOString().slice(0, 10)
}

export function addDays(dateStr: string, days: number): string {
  return toDateStr(toUtcMs(dateStr) + days * 86_400_000)
}

export function dayCountBetween(start: string, end: string): number {
  return Math.round((toUtcMs(end) - toUtcMs(start)) / 86_400_000) + 1
}
