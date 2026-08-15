import type { ChartDatum } from '../../types'
import { formatShort } from '../../utils/dates'
import './FocusChart.css'

interface FocusChartProps {
  data: ChartDatum[]
  today: string
}

export function FocusChart({ data, today }: FocusChartProps) {
  const max = Math.max(30, ...data.map((d) => d.minutes))

  return (
    <section className="chart">
      <h2 className="panel__title">Last 14 days</h2>
      <div className="chart__plot">
        {data.map((d) => (
          <div key={d.date} className="chart__col">
            <div
              className={`chart__bar${d.minutes > 0 ? ' chart__bar--on' : ''}${d.date === today ? ' chart__bar--today' : ''}`}
              style={{ height: `${Math.max(d.minutes > 0 ? 6 : 2, (d.minutes / max) * 100)}%` }}
              title={`${formatShort(d.date)} · ${d.minutes} min`}
            />
            <span className={`chart__axis${d.date === today ? ' chart__axis--today' : ''}`}>
              {new Date(`${d.date}T00:00:00Z`).getUTCDate()}
            </span>
          </div>
        ))}
      </div>
      <div className="chart__today">
        {formatShort(today)} · {data.find((d) => d.date === today)?.minutes ?? 0} min
      </div>
    </section>
  )
}
