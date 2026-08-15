import { categoryById } from '../../data/categories'
import { formatCurrency } from '../../utils/money'
import type { CategoryTotal } from '../../utils/stats'
import type { CategoryId, Expense } from '../../types'
import './summary-cards.css'

interface SummaryCardsProps {
  filteredTotal: number
  filteredCount: number
  averageAmount: number
  thisMonthAmount: number
  deltaPercent: number | null
  topCategory: CategoryTotal | null
  topExpense: Expense | null
}

function SummaryCards({
  filteredTotal,
  filteredCount,
  averageAmount,
  thisMonthAmount,
  deltaPercent,
  topCategory,
  topExpense,
}: SummaryCardsProps) {
  const deltaTone =
    deltaPercent === null || deltaPercent === 0
      ? 'neutral'
      : deltaPercent > 0
        ? 'bad'
        : 'good'
  const deltaLabel =
    deltaPercent === null
      ? 'No data last month'
      : deltaPercent === 0
        ? 'Same as last month'
        : `${deltaPercent > 0 ? '+' : '−'}${Math.abs(deltaPercent).toFixed(0)}% vs last month`

  return (
    <div className="summary-cards">
      <div className="summary-card">
        <span className="summary-card__label">Filtered total</span>
        <span className="summary-card__value">{formatCurrency(filteredTotal)}</span>
        <span className="summary-card__sub">
          {filteredCount === 0
            ? 'No expenses'
            : `${filteredCount} expense${filteredCount === 1 ? '' : 's'} · ${formatCurrency(averageAmount)} avg`}
        </span>
      </div>

      <div className="summary-card">
        <span className="summary-card__label">This month</span>
        <span className="summary-card__value">{formatCurrency(thisMonthAmount)}</span>
        <span className={`summary-card__badge summary-card__badge--${deltaTone}`}>{deltaLabel}</span>
      </div>

      <div className="summary-card">
        <span className="summary-card__label">Top category</span>
        <span className="summary-card__value">
          {topCategory ? categoryById(topCategory.category as CategoryId).label : '—'}
        </span>
        <span className="summary-card__sub">
          {topCategory ? `${Math.round(topCategory.share * 100)}% of filtered spend` : 'Nothing yet'}
        </span>
      </div>

      <div className="summary-card">
        <span className="summary-card__label">Largest expense</span>
        <span className="summary-card__value">
          {topExpense ? formatCurrency(topExpense.amount) : '—'}
        </span>
        <span className="summary-card__sub summary-card__sub--ellipsis">
          {topExpense ? topExpense.description : 'Nothing yet'}
        </span>
      </div>
    </div>
  )
}

export default SummaryCards
