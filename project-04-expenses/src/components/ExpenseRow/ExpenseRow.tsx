import type { Expense } from '../../types'
import { CATEGORY_LABELS } from '../../data/categories'
import { formatCurrency, formatDate } from '../../utils/format'
import './ExpenseRow.css'

export interface ExpenseRowProps {
  expense: Expense
  onEdit: (id: string) => void
  onDelete: (id: string) => void
}

function ExpenseRow({ expense, onEdit, onDelete }: ExpenseRowProps) {
  return (
    <li className="expense-row">
      <div className="expense-row__main">
        <span className="expense-row__description">{expense.description}</span>
        <span className="expense-row__meta">
          <span className={`expense-row__category expense-row__category--${expense.category}`}>
            {CATEGORY_LABELS[expense.category]}
          </span>
          <span>{formatDate(expense.date)}</span>
        </span>
      </div>
      <span className="expense-row__amount">{formatCurrency(expense.amount)}</span>
      <div className="expense-row__actions">
        <button
          type="button"
          className="expense-row__button"
          aria-label={`Edit "${expense.description}"`}
          onClick={() => onEdit(expense.id)}
        >
          Edit
        </button>
        <button
          type="button"
          className="expense-row__button expense-row__button--danger"
          aria-label={`Delete "${expense.description}"`}
          onClick={() => onDelete(expense.id)}
        >
          Delete
        </button>
      </div>
    </li>
  )
}

export default ExpenseRow
