import type { Expense, MonthKey } from '../types'
import { lastMonthsKeys, monthOfDateKey } from './date'

export function sumExpenses(expenses: Expense[]): number {
  return expenses.reduce((total, expense) => total + expense.amount, 0)
}

export interface CategoryTotal {
  category: string
  amount: number
  count: number
  share: number
}

export function byCategory(expenses: Expense[]): CategoryTotal[] {
  const totals = new Map<string, { amount: number; count: number }>()
  for (const expense of expenses) {
    const entry = totals.get(expense.category) ?? { amount: 0, count: 0 }
    entry.amount += expense.amount
    entry.count += 1
    totals.set(expense.category, entry)
  }

  const total = sumExpenses(expenses)
  return [...totals.entries()]
    .map(([category, { amount, count }]) => ({
      category,
      amount,
      count,
      share: total === 0 ? 0 : amount / total,
    }))
    .sort((a, b) => b.amount - a.amount)
}

export function byMonth(expenses: Expense[]): Map<MonthKey, number> {
  const map = new Map<MonthKey, number>()
  for (const expense of expenses) {
    const key = monthOfDateKey(expense.date)
    map.set(key, (map.get(key) ?? 0) + expense.amount)
  }
  return map
}

export function monthTotals(
  expenses: Expense[],
  keys: MonthKey[] = lastMonthsKeys(6),
): { key: MonthKey; amount: number }[] {
  const map = byMonth(expenses)
  return keys.map((key) => ({ key, amount: map.get(key) ?? 0 }))
}

export function averageExpense(expenses: Expense[]): number {
  return expenses.length === 0 ? 0 : sumExpenses(expenses) / expenses.length
}
