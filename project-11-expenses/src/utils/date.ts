import type { MonthKey } from '../types'

export function toMonthKey(date: Date): MonthKey {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
}

export function toDateKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

export function parseDateKey(dateKey: string): Date {
  const [year, month, day] = dateKey.split('-').map(Number)
  return new Date(year, month - 1, day)
}

export function monthOfDateKey(dateKey: string): MonthKey {
  return dateKey.slice(0, 7)
}

export function todayDateKey(): string {
  return toDateKey(new Date())
}

export function monthLabel(key: MonthKey): string {
  const [year, month] = key.split('-').map(Number)
  return new Date(year, month - 1, 1).toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric',
  })
}

export function monthShort(key: MonthKey): string {
  const [year, month] = key.split('-').map(Number)
  return new Date(year, month - 1, 1).toLocaleDateString('en-US', { month: 'short' })
}

export function lastMonthsKeys(count: number): MonthKey[] {
  const now = new Date()
  const keys: MonthKey[] = []
  for (let i = count - 1; i >= 0; i -= 1) {
    keys.push(toMonthKey(new Date(now.getFullYear(), now.getMonth() - i, 1)))
  }
  return keys
}

export function addMonths(key: MonthKey, delta: number): MonthKey {
  const [year, month] = key.split('-').map(Number)
  return toMonthKey(new Date(year, month - 1 + delta, 1))
}
