import { useState } from 'react'
import { CATEGORIES } from '../../data/categories'
import { parseAmountInput } from '../../utils/money'
import { todayDateKey } from '../../utils/date'
import type { Expense, ExpenseDraft } from '../../types'
import './expense-form.css'

interface ExpenseFormProps {
  editing: Expense | null
  onSubmit: (draft: ExpenseDraft) => void
  onCancel: () => void
}

function ExpenseForm({ editing, onSubmit, onCancel }: ExpenseFormProps) {
  const [description, setDescription] = useState(editing?.description ?? '')
  const [amount, setAmount] = useState(editing ? (editing.amount / 100).toFixed(2) : '')
  const [category, setCategory] = useState(editing?.category ?? 'food')
  const [date, setDate] = useState(editing?.date ?? todayDateKey())
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()

    const parsed = parseAmountInput(amount)
    if (description.trim() === '') {
      setError('Please enter a description.')
      return
    }
    if (parsed === null) {
      setError('Please enter a valid amount like 12.50.')
      return
    }
    if (date === '') {
      setError('Please choose a date.')
      return
    }

    setError(null)
    onSubmit({
      description: description.trim(),
      amount: parsed,
      category,
      date,
    })
    if (!editing) {
      setDescription('')
      setAmount('')
    }
  }

  return (
    <form className="expense-form" onSubmit={handleSubmit} noValidate>
      <h2 className="expense-form__title">{editing ? 'Edit expense' : 'Add expense'}</h2>

      <label className="expense-form__field">
        <span className="expense-form__label">Description</span>
        <input
          className="expense-form__input"
          type="text"
          value={description}
          placeholder="e.g. Groceries"
          autoFocus
          onChange={(event) => setDescription(event.target.value)}
        />
      </label>

      <label className="expense-form__field">
        <span className="expense-form__label">Amount</span>
        <input
          className="expense-form__input"
          type="text"
          inputMode="decimal"
          value={amount}
          placeholder="0.00"
          onChange={(event) => setAmount(event.target.value)}
        />
      </label>

      <label className="expense-form__field">
        <span className="expense-form__label">Category</span>
        <select
          className="expense-form__input"
          value={category}
          onChange={(event) => setCategory(event.target.value as Expense['category'])}
        >
          {CATEGORIES.map((c) => (
            <option key={c.id} value={c.id}>
              {c.label}
            </option>
          ))}
        </select>
      </label>

      <label className="expense-form__field">
        <span className="expense-form__label">Date</span>
        <input
          className="expense-form__input"
          type="date"
          value={date}
          onChange={(event) => setDate(event.target.value)}
        />
      </label>

      {error && <p className="expense-form__error">{error}</p>}

      <div className="expense-form__actions">
        <button type="submit" className="expense-form__submit">
          {editing ? 'Save changes' : 'Add expense'}
        </button>
        {editing && (
          <button type="button" className="expense-form__cancel" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  )
}

export default ExpenseForm
