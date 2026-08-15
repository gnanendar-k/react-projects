interface CategoryDonutProps {
  data: Array<{ category: string; value: number; color: string }>
  formatValue: (value: number) => string
}

const SIZE = 200
const RADIUS = 70
const STROKE = 26

function CategoryDonut({ data, formatValue }: CategoryDonutProps) {
  const total = data.reduce((sum, item) => sum + item.value, 0)
  const circumference = 2 * Math.PI * RADIUS

  let accumulated = 0
  const segments = data.map((item) => {
    const fraction = total === 0 ? 0 : item.value / total
    const segment = {
      ...item,
      dash: fraction * circumference,
      offset: -accumulated * circumference,
      percent: fraction * 100,
    }
    accumulated += fraction
    return segment
  })

  return (
    <div className="donut">
      <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="donut__svg">
        <g transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}>
          <circle
            className="donut__track"
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={RADIUS}
            fill="none"
            strokeWidth={STROKE}
          />
          {segments.map((segment) => (
            <circle
              key={segment.category}
              cx={SIZE / 2}
              cy={SIZE / 2}
              r={RADIUS}
              fill="none"
              stroke={segment.color}
              strokeWidth={STROKE}
              strokeDasharray={`${Math.max(0, segment.dash)} ${circumference}`}
              strokeDashoffset={segment.offset}
            />
          ))}
        </g>
        <text
          className="donut__center"
          x={SIZE / 2}
          y={SIZE / 2}
          textAnchor="middle"
          dominantBaseline="central"
        >
          {formatValue(total)}
        </text>
      </svg>

      <ul className="donut__legend">
        {segments.map((segment) => (
          <li key={segment.category}>
            <span className="donut__dot" style={{ background: segment.color }} />
            <span className="donut__name">{segment.category}</span>
            <span className="donut__percent">{Math.round(segment.percent)}%</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default CategoryDonut
