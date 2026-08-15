import { useMemo, useState } from 'react'
import type {
  Expense,
  ExpenseCategory,
  ExpenseInput,
  SortBy,
  SortDir,
} from '../../types'
import { useLocalStorageState } from '../../hooks/useLocalStorageState'
import { currentMonth, isoDate } from '../../utils/format'
import ExpenseHeader from '../ExpenseHeader/ExpenseHeader'
import ExpenseForm from '../ExpenseForm/ExpenseForm'
import ExpenseFilters from '../ExpenseFilters/ExpenseFilters'
import ExpenseSummary from '../ExpenseSummary/ExpenseSummary'
import ExpenseList from '../ExpenseList/ExpenseList'
import MonthOverview from '../MonthOverview/MonthOverview'
import './expense-app.css'

function daysAgoISO(days: number): string {
  const date = new Date()
  date.setDate(date.getDate() - days)
  return isoDate(date)
}

function seedExpenses(): Expense[] {
  const now = Date.now()
  return [
    {
      id: crypto.randomUUID(),
      description: 'Rent',
      amount: 120000,
      category: 'housing',
      date: `${currentMonth()}-01`,
      createdAt: now,
    },
    {
      id: crypto.randomUUID(),
      description: 'Groceries',
      amount: 7830,
      category: 'food',
      date: daysAgoISO(3),
      createdAt: now + 1,
    },
    {
      id: crypto.randomUUID(),
      description: 'Coffee',
      amount: 450,
      category: 'food',
      date: daysAgoISO(1),
      createdAt: now + 2,
    },
    {
      id: crypto.randomUUID(),
      description: 'Metro card',
      amount: 280,
      category: 'transport',
      date: daysAgoISO(1),
      createdAt: now + 3,
    },
    {
      id: crypto.randomUUID(),
      description: 'Electricity',
      amount: 5510,
      category: 'utilities',
      date: daysAgoISO(18),
      createdAt: now + 4,
    },
    {
      id: crypto.randomUUID(),
      description: 'Internet',
      amount: 4999,
      category: 'utilities',
      date: daysAgoISO(24),
      createdAt: now + 5,
    },
    {
      id: crypto.randomUUID(),
      description: 'Movie tickets',
      amount: 1400,
      category: 'entertainment',
      date: daysAgoISO(27),
      createdAt: now + 6,
    },
  ]
}

function compareExpenses(a: Expense, b: Expense, sortBy: SortBy, sortDir: SortDir) {
  const direction = sortDir === 'asc' ? 1 : -1
  switch (sortBy) {
    case 'amount':
      return (a.amount - b.amount) * direction
    case 'category':
      return a.category.localeCompare(b.category) * direction
    case 'date':
    default: {
      const byDate = a.date.localeCompare(b.date)
      return (byDate !== 0 ? byDate : a.createdAt - b.createdAt) * direction
    }
  }
}

function ExpenseApp() {
  const [expenses, setExpenses] = useLocalStorageState<Expense[]>('expenses', seedExpenses)
  const [month, setMonth] = useState(currentMonth())
  const [categoryFilter, setCategoryFilter] = useState<ExpenseCategory | 'all'>('all')
  const [sortBy, setSortBy] = useState<SortBy>('date')
  const [sortDir, setSortDir] = useState<SortDir>('desc')
  const [editingId, setEditingId] = useState<string | null>(null)

  const monthlyExpenses = useMemo(
    () => expenses.filter((expense) => expense.date.startsWith(month)),
    [expenses, month],
  )

  const monthTotal = useMemo(
    () => monthlyExpenses.reduce((sum, expense) => sum + expense.amount, 0),
    [monthlyExpenses],
  )

  const categoryTotals = useMemo(() => {
    const totals = new Map<ExpenseCategory, number>()
    for (const expense of monthlyExpenses) {
      totals.set(expense.category, (totals.get(expense.category) ?? 0) + expense.amount)
    }
    return [...totals.entries()]
      .map(([category, total]) => ({ category, total }))
      .sort((a, b) => b.total - a.total)
  }, [monthlyExpenses])

  const visibleExpenses = useMemo(() => {
    const filtered =
      categoryFilter === 'all'
        ? monthlyExpenses
        : monthlyExpenses.filter((expense) => expense.category === categoryFilter)
    return [...filtered].sort((a, b) => compareExpenses(a, b, sortBy, sortDir))
  }, [monthlyExpenses, categoryFilter, sortBy, sortDir])

  const monthsOverview = useMemo(() => {
    const totals = new Map<string, number>()
    for (const expense of expenses) {
      const expenseMonth = expense.date.slice(0, 7)
      totals.set(expenseMonth, (totals.get(expenseMonth) ?? 0) + expense.amount)
    }
    return [...totals.entries()]
      .map(([entryMonth, total]) => ({ month: entryMonth, total }))
      .sort((a, b) => b.month.localeCompare(a.month))
  }, [expenses])

  const editingExpense = editingId
    ? expenses.find((expense) => expense.id === editingId) ?? null
    : null

  function addExpense(input: ExpenseInput) {
    const expense: Expense = { ...input, id: crypto.randomUUID(), createdAt: Date.now() }
    setExpenses((current) => [...current, expense])
  }

  function updateExpense(id: string, input: ExpenseInput) {
    setExpenses((current) =>
      current.map((expense) => (expense.id === id ? { ...expense, ...input } : expense)),
    )
    setEditingId(null)
  }

  function deleteExpense(id: string) {
    setExpenses((current) => current.filter((expense) => expense.id !== id))
    if (editingId === id) setEditingId(null)
  }

  function handleSubmit(input: ExpenseInput) {
    if (editingExpense) updateExpense(editingExpense.id, input)
    else addExpense(input)
  }

  return (
    <div className="expense-app">
      <ExpenseHeader expenseCount={expenses.length} />
      <ExpenseForm
        key={editingExpense?.id ?? 'new'}
        initial={editingExpense}
        onSubmit={handleSubmit}
        onCancel={editingExpense ? () => setEditingId(null) : undefined}
      />
      <ExpenseFilters
        month={month}
        onMonthChange={setMonth}
        categoryFilter={categoryFilter}
        onCategoryChange={setCategoryFilter}
        sortBy={sortBy}
        onSortByChange={setSortBy}
        sortDir={sortDir}
        onToggleSortDir={() => setSortDir((dir) => (dir === 'asc' ? 'desc' : 'asc'))}
      />
      <ExpenseSummary
        month={month}
        monthTotal={monthTotal}
        expenseCount={monthlyExpenses.length}
        categoryTotals={categoryTotals}
      />
      <ExpenseList
        expenses={visibleExpenses}
        hasAnyExpenses={expenses.length > 0}
        onEdit={setEditingId}
        onDelete={deleteExpense}
      />
      <MonthOverview
        months={monthsOverview}
        selectedMonth={month}
        onSelectMonth={setMonth}
      />
    </div>
  )
}

export default ExpenseApp
