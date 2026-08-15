import { useRef, useState } from 'react'
import type { ChartPoint } from '../../types'

interface LineChartProps {
  points: ChartPoint[]
  color: string
  formatValue: (value: number) => string
  formatLabel: (label: number) => string
}

const W = 640
const H = 200
const PAD_L = 46
const PAD_R = 10
const PAD_T = 12
const PAD_B = 24

const GRID_FRACTIONS = [0, 0.25, 0.5, 0.75, 1]

function LineChart({ points, color, formatValue, formatLabel }: LineChartProps) {
  const svgRef = useRef<SVGSVGElement | null>(null)
  const [hover, setHover] = useState<number | null>(null)

  const n = points.length
  const plotW = W - PAD_L - PAD_R
  const plotH = H - PAD_T - PAD_B
  const max = Math.max(...points.map((point) => point.value), 0)
  const min = Math.min(...points.map((point) => point.value), 0)

  const x = (index: number): number => (n <= 1 ? PAD_L + plotW / 2 : PAD_L + (index / (n - 1)) * plotW)
  const y = (value: number): number => PAD_T + (1 - (max === min ? 0 : (value - min) / (max - min))) * plotH

  const linePath = points
    .map((point, index) => `${index === 0 ? 'M' : 'L'}${x(index).toFixed(2)} ${y(point.value).toFixed(2)}`)
    .join(' ')
  const areaPath = `${linePath} L${x(n - 1).toFixed(2)} ${(PAD_T + plotH).toFixed(2)} L${x(0).toFixed(2)} ${(PAD_T + plotH).toFixed(2)} Z`

  const axisStep = Math.max(1, Math.floor((n - 1) / 6))
  const xLabelIndices = points.map((_, index) => index).filter((index) => index % axisStep === 0 || index === n - 1)

  const handleMove = (event: React.MouseEvent) => {
    const rect = svgRef.current?.getBoundingClientRect()
    if (!rect) return
    const px = ((event.clientX - rect.left) / rect.width) * W
    const ratio = Math.min(1, Math.max(0, (px - PAD_L) / plotW))
    setHover(Math.round(ratio * (n - 1)))
  }

  const hovered = hover !== null ? points[hover] : null

  return (
    <div className="chart" onMouseMove={handleMove} onMouseLeave={() => setHover(null)}>
      <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} className="chart__svg">
        {GRID_FRACTIONS.map((fraction) => {
          const gridY = PAD_T + fraction * plotH
          const gridValue = min + (max - min) * (1 - fraction)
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
                {formatValue(gridValue)}
              </text>
            </g>
          )
        })}

        <path d={areaPath} fill={color} opacity={0.12} />
        <path
          d={linePath}
          fill="none"
          stroke={color}
          strokeWidth={2}
          strokeLinejoin="round"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />

        {hovered && (
          <g>
            <line
              className="chart__grid"
              x1={x(hover ?? 0)}
              x2={x(hover ?? 0)}
              y1={PAD_T}
              y2={PAD_T + plotH}
              vectorEffect="non-scaling-stroke"
            />
            <circle cx={x(hover ?? 0)} cy={y(hovered.value)} r={4} fill={color} />
          </g>
        )}

        {xLabelIndices.map((index) => (
          <text
            key={index}
            className="chart__axis-label"
            x={x(index)}
            y={H - 6}
            textAnchor="middle"
          >
            {formatLabel(points[index].label)}
          </text>
        ))}
      </svg>

      {hovered && (
        <div className="chart__tooltip" style={{ left: `${(x(hover ?? 0) / W) * 100}%` }}>
          <span className="chart__tooltip-label">{formatLabel(hovered.label)}</span>
          <span className="chart__tooltip-value">{formatValue(hovered.value)}</span>
        </div>
      )}
    </div>
  )
}

export default LineChart
