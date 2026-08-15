import { formatCurrency } from '../../utils/money'
import { monthShort } from '../../utils/date'
import type { MonthKey } from '../../types'
import './monthly-bars.css'

export interface MonthTotal {
  key: MonthKey
  amount: number
}

interface MonthlyBarsProps {
  totals: MonthTotal[]
  selectedMonth: MonthKey | ''
  onSelectMonth: (key: MonthKey) => void
}

const BAR_WIDTH = 30
const BAR_GAP = 16
const CHART_HEIGHT = 150
const LABEL_SPACE = 22

function MonthlyBars({ totals, selectedMonth, onSelectMonth }: MonthlyBarsProps) {
  const max = Math.max(...totals.map((total) => total.amount), 1)
  const width = totals.length * (BAR_WIDTH + BAR_GAP) - BAR_GAP

  return (
    <div className="monthly-bars">
      <svg
        viewBox={`0 0 ${width} ${CHART_HEIGHT + LABEL_SPACE}`}
        role="img"
        aria-label="Monthly spending, last six months"
      >
        {totals.map((total, index) => {
          const height = (total.amount / max) * CHART_HEIGHT
          const x = index * (BAR_WIDTH + BAR_GAP)
          const y = CHART_HEIGHT - height
          const active = total.key === selectedMonth
          return (
            <g key={total.key} className="monthly-bars__group">
              <title>
                {monthShort(total.key)}: {formatCurrency(total.amount)}
              </title>
              <rect
                className={`monthly-bars__bar${active ? ' monthly-bars__bar--active' : ''}`}
                x={x}
                y={y}
                width={BAR_WIDTH}
                height={Math.max(height, 2)}
                rx={4}
                onClick={() => onSelectMonth(total.key)}
              />
              <text x={x + BAR_WIDTH / 2} y={CHART_HEIGHT + LABEL_SPACE - 6} textAnchor="middle">
                {monthShort(total.key)}
              </text>
            </g>
          )
        })}
      </svg>
      <p className="monthly-bars__hint">
        Click a bar to filter to that month. Click again to clear.
      </p>
    </div>
  )
}

export default MonthlyBars
