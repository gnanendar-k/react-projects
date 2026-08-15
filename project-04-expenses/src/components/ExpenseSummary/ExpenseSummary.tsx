import type { ExpenseCategory } from '../../types'
import { CATEGORY_LABELS } from '../../data/categories'
import { formatCurrency, monthLabel } from '../../utils/format'
import './ExpenseSummary.css'

export interface ExpenseSummaryProps {
  month: string
  monthTotal: number
  expenseCount: number
  categoryTotals: { category: ExpenseCategory; total: number }[]
}

function ExpenseSummary({
  month,
  monthTotal,
  expenseCount,
  categoryTotals,
}: ExpenseSummaryProps) {
  return (
    <section className="expense-summary" aria-label="Monthly summary">
      <div className="expense-summary__total">
        <span className="expense-summary__month">{monthLabel(month)}</span>
        <span className="expense-summary__amount">{formatCurrency(monthTotal)}</span>
        <span className="expense-summary__count">{expenseCount} expenses</span>
      </div>

      <ul className="expense-summary__categories">
        {categoryTotals.length === 0 ? (
          <li className="expense-summary__none">No expenses this month.</li>
        ) : (
          categoryTotals.map(({ category, total }) => (
            <li key={category} className="expense-summary__category">
              <span
                className={`expense-summary__dot expense-summary__dot--${category}`}
              />
              <span className="expense-summary__category-label">
                {CATEGORY_LABELS[category]}
              </span>
              <span className="expense-summary__category-amount">
                {formatCurrency(total)}
              </span>
            </li>
          ))
        )}
      </ul>
    </section>
  )
}

export default ExpenseSummary
