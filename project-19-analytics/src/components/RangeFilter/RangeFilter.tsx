import { RANGES } from '../../utils/stats'
import type { RangeId } from '../../types'
import './range-filter.css'

interface RangeFilterProps {
  value: RangeId
  onChange: (range: RangeId) => void
}

function RangeFilter({ value, onChange }: RangeFilterProps) {
  return (
    <div className="range-filter" role="group" aria-label="Date range">
      {RANGES.map((range) => (
        <button
          key={range.id}
          type="button"
          className={`range-filter__button${value === range.id ? ' range-filter__button--active' : ''}`}
          onClick={() => onChange(range.id)}
        >
          {range.label}
        </button>
      ))}
    </div>
  )
}

export default RangeFilter
