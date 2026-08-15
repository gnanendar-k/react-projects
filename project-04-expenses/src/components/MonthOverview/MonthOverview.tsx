import { formatCurrency, monthLabel } from '../../utils/format'
import './MonthOverview.css'

export interface MonthOverviewProps {
  months: { month: string; total: number }[]
  selectedMonth: string
  onSelectMonth: (month: string) => void
}

function MonthOverview({ months, selectedMonth, onSelectMonth }: MonthOverviewProps) {
  return (
    <section className="month-overview" aria-labelledby="month-overview-title">
      <h2 id="month-overview-title" className="month-overview__title">
        By month
      </h2>
      <ul className="month-overview__list">
        {months.map(({ month, total }) => {
          const isSelected = month === selectedMonth
          return (
            <li key={month} className="month-overview__item">
              <button
                type="button"
                className={`month-overview__button${
                  isSelected ? ' month-overview__button--selected' : ''
                }`}
                aria-pressed={isSelected}
                onClick={() => onSelectMonth(month)}
              >
                <span>{monthLabel(month)}</span>
                <span className="month-overview__total">{formatCurrency(total)}</span>
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

export default MonthOverview
