import type { Expense } from '../../types'
import ExpenseRow from '../ExpenseRow/ExpenseRow'
import './ExpenseList.css'

export interface ExpenseListProps {
  expenses: Expense[]
  hasAnyExpenses: boolean
  onEdit: (id: string) => void
  onDelete: (id: string) => void
}

function ExpenseList({ expenses, hasAnyExpenses, onEdit, onDelete }: ExpenseListProps) {
  if (expenses.length === 0) {
    return (
      <p className="expense-list__empty">
        {hasAnyExpenses
          ? 'No expenses match these filters.'
          : 'Add your first expense above.'}
      </p>
    )
  }

  return (
    <ul className="expense-list">
      {expenses.map((expense) => (
        <ExpenseRow
          key={expense.id}
          expense={expense}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </ul>
  )
}

export default ExpenseList
