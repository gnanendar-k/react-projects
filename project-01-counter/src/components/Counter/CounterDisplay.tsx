export interface CounterDisplayProps {
  value: number
  min: number
  max: number
}

function CounterDisplay({ value, min, max }: CounterDisplayProps) {
  const atMin = value <= min
  const atMax = value >= max

  return (
    <div className="counter-display">
      <div className="counter-display__range">
        min {min} / max {max}
      </div>
      <div className="counter-display__value" aria-live="polite">
        {value}
      </div>
      {atMin && <p className="counter-display__hint">At minimum</p>}
      {atMax && <p className="counter-display__hint">At maximum</p>}
    </div>
  )
}

export default CounterDisplay
