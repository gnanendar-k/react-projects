import { useMemo, useState } from 'react'
import { useExpenses } from './hooks/useExpenses'
import { averageExpense, byCategory, monthTotals, sumExpenses } from './utils/stats'
import { addMonths, monthLabel, monthOfDateKey, toMonthKey } from './utils/date'
import ExpenseForm from './components/ExpenseForm/ExpenseForm'
import ExpenseList from './components/ExpenseList/ExpenseList'
import Filters from './components/Filters/Filters'
import CategoryDonut from './components/Charts/CategoryDonut'
import MonthlyBars from './components/Charts/MonthlyBars'
import SummaryCards from './components/SummaryCards/SummaryCards'
import type { CategoryId, ExpenseDraft, MonthKey } from './types'
import './app.css'

function App() {
  const { expenses, add, update, remove } = useExpenses()
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState<CategoryId | ''>('')
  const [monthFilter, setMonthFilter] = useState<MonthKey | ''>('')
  const [editingId, setEditingId] = useState<string | null>(null)

  const editing = editingId ? expenses.find((expense) => expense.id === editingId) ?? null : null

  const sorted = useMemo(
    () => [...expenses].sort((a, b) => b.date.localeCompare(a.date)),
    [expenses],
  )

  const months = useMemo(() => {
    const seen = new Set<MonthKey>()
    for (const expense of sorted) seen.add(monthOfDateKey(expense.date))
    return [...seen].sort((a, b) => b.localeCompare(a))
  }, [sorted])

  const facetFiltered = useMemo(
    () =>
      sorted.filter(
        (expense) =>
          (categoryFilter === '' || expense.category === categoryFilter) &&
          (search === '' || expense.description.toLowerCase().includes(search.toLowerCase())),
      ),
    [sorted, categoryFilter, search],
  )

  const filtered = useMemo(
    () =>
      monthFilter === ''
        ? facetFiltered
        : facetFiltered.filter((expense) => monthOfDateKey(expense.date) === monthFilter),
    [facetFiltered, monthFilter],
  )

  const filteredTotal = sumExpenses(filtered)
  const filteredCount = filtered.length
  const averageAmount = averageExpense(filtered)

  const thisMonthKey = toMonthKey(new Date())
  const lastMonthKey = addMonths(thisMonthKey, -1)
  const thisMonthAmount = sumExpenses(
    sorted.filter((expense) => monthOfDateKey(expense.date) === thisMonthKey),
  )
  const lastMonthAmount = sumExpenses(
    sorted.filter((expense) => monthOfDateKey(expense.date) === lastMonthKey),
  )
  const deltaPercent =
    lastMonthAmount === 0 ? null : ((thisMonthAmount - lastMonthAmount) / lastMonthAmount) * 100

  const categoryTotals = byCategory(filtered)
  const topCategory = categoryTotals[0] ?? null
  const topExpense = [...filtered].sort((a, b) => b.amount - a.amount)[0] ?? null

  const barTotals = monthTotals(facetFiltered)

  const handleSubmit = (draft: ExpenseDraft) => {
    if (editing) {
      update(editing.id, draft)
    } else {
      add(draft)
    }
    setEditingId(null)
  }

  const clearFilters = () => {
    setSearch('')
    setCategoryFilter('')
    setMonthFilter('')
  }

  return (
    <div className="app">
      <header className="app__header">
        <span className="app__brand">Ledger</span>
        <span className="app__subtitle">Expense tracker</span>
        <span className="app__count">
          {expenses.length} expense{expenses.length === 1 ? '' : 's'} recorded
        </span>
      </header>

      <div className="app__body">
        <aside className="app__sidebar">
          <ExpenseForm
            key={editing?.id ?? 'new'}
            editing={editing}
            onSubmit={handleSubmit}
            onCancel={() => setEditingId(null)}
          />
        </aside>

        <main className="app__main">
          <Filters
            search={search}
            onSearchChange={setSearch}
            category={categoryFilter}
            onCategoryChange={setCategoryFilter}
            month={monthFilter}
            onMonthChange={setMonthFilter}
            months={months}
            onClear={clearFilters}
          />

          <div className="app__content">
            <SummaryCards
              filteredTotal={filteredTotal}
              filteredCount={filteredCount}
              averageAmount={averageAmount}
              thisMonthAmount={thisMonthAmount}
              deltaPercent={deltaPercent}
              topCategory={topCategory}
              topExpense={topExpense}
            />

            <div className="app__charts">
              <section className="app__panel">
                <h3 className="app__panel-title">
                  Spending by category
                  {monthFilter && <span className="app__panel-context">{monthLabel(monthFilter)}</span>}
                </h3>
                <CategoryDonut totals={categoryTotals} totalAmount={filteredTotal} />
              </section>

              <section className="app__panel">
                <h3 className="app__panel-title">Last 6 months</h3>
                <MonthlyBars
                  totals={barTotals}
                  selectedMonth={monthFilter}
                  onSelectMonth={(key) =>
                    setMonthFilter((current) => (current === key ? '' : key))
                  }
                />
              </section>
            </div>

            <section className="app__panel">
              <h3 className="app__panel-title">Expenses</h3>
              <ExpenseList
                expenses={filtered}
                editingId={editingId}
                onEdit={(expense) => setEditingId(expense.id)}
                onDelete={remove}
              />
            </section>
          </div>
        </main>
      </div>
    </div>
  )
}

export default App
