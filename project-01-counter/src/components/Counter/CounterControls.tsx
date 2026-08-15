export interface CounterControlsProps {
  onIncrement: () => void
  onDecrement: () => void
  onIncrementBy: (n: number) => void
  onReset: () => void
  canIncrement: boolean
  canDecrement: boolean
}

function CounterControls({
  onIncrement,
  onDecrement,
  onIncrementBy,
  onReset,
  canIncrement,
  canDecrement,
}: CounterControlsProps) {
  return (
    <div className="counter-controls">
      <div className="counter-controls__row">
        <button type="button" onClick={onDecrement} disabled={!canDecrement}>
          -1
        </button>
        <button type="button" onClick={onIncrement} disabled={!canIncrement}>
          +1
        </button>
      </div>
      <div className="counter-controls__row">
        <button type="button" onClick={() => onIncrementBy(5)} disabled={!canIncrement}>
          +5
        </button>
        <button type="button" onClick={() => onIncrementBy(-5)} disabled={!canDecrement}>
          -5
        </button>
        <button type="button" onClick={onReset}>
          Reset
        </button>
      </div>
    </div>
  )
}

export default CounterControls
