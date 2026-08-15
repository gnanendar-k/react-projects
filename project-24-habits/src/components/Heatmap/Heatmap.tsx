import { levelForCount } from '../../utils/habits'
import { formatShort, MONTHS_SHORT } from '../../utils/dates'
import './heatmap.css'

const ROW_LABELS = ['', 'Mon', '', 'Wed', '', 'Fri', '']

interface HeatmapProps {
  grid: (string | null)[][]
  counts: Map<string, number>
  today: string
}

function Heatmap({ grid, counts, today }: HeatmapProps) {
  const month = MONTHS_SHORT[Number(today.slice(5, 7)) - 1]

  return (
    <div className="heatmap">
      <div className="heatmap__top">
        <span className="heatmap__title">
          {grid.length} weeks · {month}
        </span>
        <span className="heatmap__today">
          today is {formatShort(today)}
        </span>
      </div>

      <div className="heatmap__wrap">
        <div className="heatmap__labels">
          {ROW_LABELS.map((label, index) => (
            <span key={index} className="heatmap__row-label">
              {label}
            </span>
          ))}
        </div>

        <div className="heatmap__cols">
          {grid.map((column, columnIndex) => (
            <div className="heatmap__col" key={columnIndex}>
              {column.map((date, rowIndex) => {
                if (date === null) return <span key={rowIndex} className="heatmap__cell heatmap__cell--blank" />
                const count = counts.get(date) ?? 0
                const isToday = date === today
                return (
                  <span
                    key={date}
                    className={`heatmap__cell heatmap__cell--level-${levelForCount(count)}${isToday ? ' heatmap__cell--today' : ''}`}
                    title={`${formatShort(date)} · ${count} ${count === 1 ? 'habit' : 'habits'}`}
                  />
                )
              })}
            </div>
          ))}
        </div>
      </div>

      <div className="heatmap__legend">
        <span>Less</span>
        <span className="heatmap__cell heatmap__cell--level-0" />
        <span className="heatmap__cell heatmap__cell--level-1" />
        <span className="heatmap__cell heatmap__cell--level-2" />
        <span className="heatmap__cell heatmap__cell--level-3" />
        <span className="heatmap__cell heatmap__cell--level-4" />
        <span>More</span>
      </div>
    </div>
  )
}

export default Heatmap
