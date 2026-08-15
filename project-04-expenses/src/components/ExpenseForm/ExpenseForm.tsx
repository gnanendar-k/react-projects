import { useState } from 'react'
import type { FormEvent } from 'react'
import type { Expense, ExpenseCategory, ExpenseInput } from '../../types'
import { CATEGORIES } from '../../data/categories'
import { isoDate } from '../../utils/format'
import './ExpenseForm.css'

export interface ExpenseFormProps {
  initial?: Expense | null
  onSubmit: (input: ExpenseInput) => void
  onCancel?: () => void
}

function ExpenseForm({ initial, onSubmit, onCancel }: ExpenseFormProps) {
  const [description, setDescription] = useState(initial?.description ?? '')
  const [amount, setAmount] = useState(
    initial ? String(initial.amount / 100) : '',
  )
  const [category, setCategory] = useState<ExpenseCategory>(initial?.category ?? 'food')
  const [date, setDate] = useState(initial?.date ?? isoDate(new Date()))

  const amountCents = Math.round(parseFloat(amount) * 100)
  const canSubmit =
    description.trim().length > 0 && Number.isFinite(amountCents) && amountCents > 0

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!canSubmit) return
    onSubmit({
      description: description.trim(),
      amount: amountCents,
      category,
      date,
    })
    if (!initial) {
      setDescription('')
      setAmount('')
      setCategory('food')
      setDate(isoDate(new Date()))
    }
  }

  return (
    <form className="expense-form" onSubmit={handleSubmit}>
      <h2 className="expense-form__title">
        {initial ? 'Edit expense' : 'Add expense'}
      </h2>
      <div className="expense-form__grid">
        <input
          className="expense-form__input"
          type="text"
          placeholder="Description"
          aria-label="Description"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
        />
        <input
          className="expense-form__input"
          type="number"
          inputMode="decimal"
          min="0.01"
          step="0.01"
          placeholder="0.00"
          aria-label="Amount in dollars"
          value={amount}
          onChange={(event) => setAmount(event.target.value)}
        />
        <select
          className="expense-form__input"
          aria-label="Category"
          value={category}
          onChange={(event) => setCategory(event.target.value as ExpenseCategory)}
        >
          {CATEGORIES.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <input
          className="expense-form__input"
          type="date"
          aria-label="Date"
          value={date}
          onChange={(event) => setDate(event.target.value)}
        />
      </div>
      <div className="expense-form__actions">
        {onCancel && (
          <button type="button" className="expense-form__button" onClick={onCancel}>
            Cancel
          </button>
        )}
        <button
          type="submit"
          className="expense-form__button expense-form__button--primary"
          disabled={!canSubmit}
        >
          {initial ? 'Save changes' : 'Add expense'}
        </button>
      </div>
    </form>
  )
}

export default ExpenseForm
