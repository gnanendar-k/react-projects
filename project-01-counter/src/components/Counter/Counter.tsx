import { useState } from 'react'
import CounterControls from './CounterControls'
import CounterDisplay from './CounterDisplay'
import CounterHistory from './CounterHistory'
import './counter.css'

export interface CounterProps {
  min?: number
  max?: number
  initialValue?: number
}

function Counter({ min = -10, max = 10, initialValue = 0 }: CounterProps) {
  const [count, setCount] = useState(initialValue)
  const [history, setHistory] = useState<number[]>([])

  function applyDelta(delta: number) {
    const next = Math.min(max, Math.max(min, count + delta))
    if (next === count) return
    setCount(next)
    setHistory((entries) => [...entries, next - count])
  }

  function handleReset() {
    setCount(initialValue)
    setHistory([])
  }

  return (
    <section className="counter" aria-label="Counter playground">
      <CounterDisplay value={count} min={min} max={max} />
      <CounterControls
        onIncrement={() => applyDelta(1)}
        onDecrement={() => applyDelta(-1)}
        onIncrementBy={applyDelta}
        onReset={handleReset}
        canIncrement={count < max}
        canDecrement={count > min}
      />
      <CounterHistory entries={history} />
    </section>
  )
}

export default Counter
