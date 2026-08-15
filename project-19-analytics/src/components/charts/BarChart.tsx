import type { ChartPoint } from '../../types'

interface BarChartProps {
  points: ChartPoint[]
  color: string
  formatValue: (value: number) => string
  formatLabel: (date: string) => string
}

const W = 640
const H = 200
const PAD_L = 46
const PAD_R = 10
const PAD_T = 12
const PAD_B = 24

const GRID_FRACTIONS = [0, 0.25, 0.5, 0.75, 1]

function BarChart({ points, color, formatValue, formatLabel }: BarChartProps) {
  const n = points.length
  const plotW = W - PAD_L - PAD_R
  const plotH = H - PAD_T - PAD_B
  const max = Math.max(...points.map((point) => point.value), 0)

  const x = (index: number): number => (n <= 1 ? PAD_L + plotW / 2 : PAD_L + (index / (n - 1)) * plotW)
  const y = (value: number): number => PAD_T + (1 - (max === 0 ? 0 : value / max)) * plotH
  const barWidth = Math.max(2, (plotW / n) * 0.55)

  const axisStep = Math.max(1, Math.floor((n - 1) / 6))
  const xLabelIndices = points.map((_, index) => index).filter((index) => index % axisStep === 0 || index === n - 1)

  return (
    <div className="chart">
      <svg viewBox={`0 0 ${W} ${H}`} className="chart__svg">
        {GRID_FRACTIONS.map((fraction) => {
          const gridY = y(max * fraction)
          return (
            <g key={fraction}>
              <line
                className="chart__grid"
                x1={PAD_L}
                x2={W - PAD_R}
                y1={gridY}
                y2={gridY}
                vectorEffect="non-scaling-stroke"
              />
              <text className="chart__axis-label" x={PAD_L - 6} y={gridY + 3} textAnchor="end">
                {formatValue(max * fraction)}
              </text>
            </g>
          )
        })}

        {points.map((point, index) => (
          <rect
            key={index}
            x={x(index) - barWidth / 2}
            y={y(point.value)}
            width={barWidth}
            height={Math.max(1, PAD_T + plotH - y(point.value))}
            rx={2}
            fill={color}
            opacity={0.85}
          />
        ))}

        {xLabelIndices.map((index) => (
          <text
            key={index}
            className="chart__axis-label"
            x={x(index)}
            y={H - 6}
            textAnchor="middle"
          >
            {formatLabel(points[index].date)}
          </text>
        ))}
      </svg>
    </div>
  )
}

export default BarChart
