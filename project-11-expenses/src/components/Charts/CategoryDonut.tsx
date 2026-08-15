import { categoryById } from '../../data/categories'
import { formatCurrency } from '../../utils/money'
import type { CategoryTotal } from '../../utils/stats'
import type { CategoryId } from '../../types'
import './category-donut.css'

interface CategoryDonutProps {
  totals: CategoryTotal[]
  totalAmount: number
}

const RADIUS = 52
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

function CategoryDonut({ totals, totalAmount }: CategoryDonutProps) {
  if (totals.length === 0) {
    return <p className="category-donut__empty">No spending to break down.</p>
  }

  let offset = 0

  return (
    <div className="category-donut">
      <div className="category-donut__chart">
        <svg viewBox="0 0 120 120" role="img" aria-label="Spending by category">
          <circle cx="60" cy="60" r={RADIUS} className="category-donut__track" />
          {totals.map((total) => {
            const length = total.share * CIRCUMFERENCE
            const slice = (
              <circle
                key={total.category}
                cx="60"
                cy="60"
                r={RADIUS}
                className="category-donut__slice"
                stroke={categoryById(total.category as CategoryId).color}
                strokeDasharray={`${length} ${CIRCUMFERENCE - length}`}
                strokeDashoffset={-offset}
              />
            )
            offset += length
            return slice
          })}
          <text x="60" y="58" textAnchor="middle" className="category-donut__total">
            {formatCurrency(totalAmount)}
          </text>
          <text x="60" y="73" textAnchor="middle" className="category-donut__caption">
            total
          </text>
        </svg>
      </div>

      <ul className="category-donut__legend">
        {totals.map((total) => {
          const category = categoryById(total.category as CategoryId)
          return (
            <li key={total.category} className="category-donut__legend-item">
              <span
                className="category-donut__swatch"
                style={{ background: category.color }}
              />
              <span className="category-donut__legend-label">{category.label}</span>
              <span className="category-donut__legend-amount">
                {formatCurrency(total.amount)}
              </span>
              <span className="category-donut__legend-share">
                {Math.round(total.share * 100)}%
              </span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

export default CategoryDonut
