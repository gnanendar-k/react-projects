import { useCallback } from 'react'
import { useLocalStorageState } from './useLocalStorageState'
import { toDateKey } from '../utils/date'
import type { CategoryId, Expense, ExpenseDraft } from '../types'

function seedExpenses(): Expense[] {
  const today = new Date()
  const at = (
    daysAgo: number,
    description: string,
    amount: number,
    category: CategoryId,
  ): Expense => {
    const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() - daysAgo)
    return { id: crypto.randomUUID(), description, amount, category, date: toDateKey(date) }
  }

  return [
    at(2, 'Groceries', 5240, 'food'),
    at(4, 'Rent', 129900, 'housing'),
    at(5, 'Bus pass', 12000, 'transport'),
    at(8, 'Cinema', 2840, 'entertainment'),
    at(11, 'Electricity', 8340, 'utilities'),
    at(15, 'Gym membership', 3990, 'health'),
    at(18, 'Phone plan', 4599, 'utilities'),
    at(22, 'Groceries', 7845, 'food'),
    at(26, 'Coffee', 485, 'food'),
    at(30, 'Train tickets', 6400, 'transport'),
    at(34, 'Headphones', 8900, 'shopping'),
    at(38, 'Groceries', 6130, 'food'),
    at(42, 'Dinner out', 6730, 'food'),
    at(47, 'Internet', 6999, 'utilities'),
    at(52, 'Dentist', 10500, 'health'),
    at(57, 'Clothes', 12450, 'shopping'),
    at(63, 'Groceries', 5500, 'food'),
    at(68, 'Streaming', 1599, 'entertainment'),
    at(73, 'Taxi', 1980, 'transport'),
    at(78, 'Birthday gift', 2500, 'other'),
    at(84, 'Water bill', 2700, 'utilities'),
    at(90, 'Groceries', 6930, 'food'),
    at(95, 'Electricity', 8120, 'utilities'),
    at(102, 'Groceries', 4960, 'food'),
    at(110, 'Car service', 18000, 'transport'),
    at(118, 'Groceries', 7010, 'food'),
    at(125, 'Concert tickets', 5500, 'entertainment'),
    at(132, 'Insurance', 7299, 'health'),
    at(140, 'Rent', 129900, 'housing'),
    at(150, 'Groceries', 5890, 'food'),
    at(158, 'Phone plan', 4599, 'utilities'),
    at(165, 'Dining out', 4920, 'food'),
  ]
}

export function useExpenses() {
  const [expenses, setExpenses] = useLocalStorageState<Expense[]>('expenses', seedExpenses)

  const add = useCallback(
    (draft: ExpenseDraft) => {
      const expense: Expense = { ...draft, id: crypto.randomUUID() }
      setExpenses((current) => [...current, expense])
      return expense
    },
    [setExpenses],
  )

  const update = useCallback(
    (id: string, patch: ExpenseDraft) => {
      setExpenses((current) => current.map((e) => (e.id === id ? { ...e, ...patch } : e)))
    },
    [setExpenses],
  )

  const remove = useCallback(
    (id: string) => {
      setExpenses((current) => current.filter((e) => e.id !== id))
    },
    [setExpenses],
  )

  return { expenses, add, update, remove }
}
