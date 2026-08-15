import { categoryById } from '../../data/categories'
import { formatCurrency } from '../../utils/money'
import { parseDateKey } from '../../utils/date'
import type { Expense } from '../../types'
import './expense-list.css'

interface ExpenseListProps {
  expenses: Expense[]
  editingId: string | null
  onEdit: (expense: Expense) => void
  onDelete: (id: string) => void
}

function ExpenseList({ expenses, editingId, onEdit, onDelete }: ExpenseListProps) {
  const total = expenses.reduce((sum, expense) => sum + expense.amount, 0)

  if (expenses.length === 0) {
    return <p className="expense-list__empty">No expenses match the current filters.</p>
  }

  return (
    <div className="expense-list">
      <table className="expense-list__table">
        <thead>
          <tr>
            <th>Date</th>
            <th>Description</th>
            <th>Category</th>
            <th className="expense-list__amount">Amount</th>
            <th className="expense-list__actions" aria-label="Actions" />
          </tr>
        </thead>
        <tbody>
          {expenses.map((expense) => {
            const category = categoryById(expense.category)
            return (
              <tr
                key={expense.id}
                className={expense.id === editingId ? 'expense-list__row--editing' : undefined}
              >
                <td className="expense-list__date">
                  {parseDateKey(expense.date).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </td>
                <td className="expense-list__description">{expense.description}</td>
                <td>
                  <span
                    className="expense-list__chip"
                    style={{ color: category.color, borderColor: category.color }}
                  >
                    {category.label}
                  </span>
                </td>
                <td className="expense-list__amount expense-list__amount--value">
                  {formatCurrency(expense.amount)}
                </td>
                <td className="expense-list__actions">
                  <button
                    type="button"
                    className="expense-list__action"
                    onClick={() => onEdit(expense)}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="expense-list__action expense-list__action--delete"
                    onClick={() => onDelete(expense.id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            )
          })}
        </tbody>
        <tfoot>
          <tr>
            <td colSpan={3}>Total ({expenses.length} expenses)</td>
            <td className="expense-list__amount expense-list__amount--total">
              {formatCurrency(total)}
            </td>
            <td />
          </tr>
        </tfoot>
      </table>
    </div>
  )
}

export default ExpenseList
