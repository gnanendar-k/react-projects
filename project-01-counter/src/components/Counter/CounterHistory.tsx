export interface CounterHistoryProps {
  entries: number[]
}

function CounterHistory({ entries }: CounterHistoryProps) {
  return (
    <div className="counter-history">
      <h2 className="counter-history__title">History</h2>
      {entries.length === 0 ? (
        <p className="counter-history__empty">No actions yet</p>
      ) : (
        <ul className="counter-history__list">
          {entries.map((delta, index) => (
            <li key={index} className="counter-history__entry">
              {delta > 0 ? `+${delta}` : String(delta)}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default CounterHistory
