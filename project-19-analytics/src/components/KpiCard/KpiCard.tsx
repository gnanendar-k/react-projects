import { formatDelta } from '../../utils/format'
import './kpi-card.css'

interface KpiCardProps {
  label: string
  value: string
  delta: number | null
}

function KpiCard({ label, value, delta }: KpiCardProps) {
  return (
    <article className="kpi-card">
      <span className="kpi-card__label">{label}</span>
      <span className="kpi-card__value">{value}</span>
      <span
        className={`kpi-card__delta${delta !== null && delta >= 0 ? ' kpi-card__delta--up' : ' kpi-card__delta--down'}`}
      >
        {delta !== null && delta >= 0 ? '▲' : '▼'} {formatDelta(delta)}
      </span>
    </article>
  )
}

export default KpiCard
