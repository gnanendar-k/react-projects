import type { WatchlistEntry } from '../../types'
import './watchlist.css'

interface WatchlistProps {
  entries: WatchlistEntry[]
  priceOf: (assetId: string) => number
  onUpdate: (id: string, amount: number) => void
  onRemove: (id: string) => void
}

function entryValue(entry: WatchlistEntry, price: number): number {
  return entry.amount * price
}

function formatUsd(value: number): string {
  return value.toLocaleString('en-US', { style: 'currency', currency: 'USD' })
}

function Watchlist({ entries, priceOf, onUpdate, onRemove }: WatchlistProps) {
  const total = entries.reduce(
    (sum, entry) => sum + entryValue(entry, priceOf(entry.assetId)),
    0,
  )

  return (
    <section className="watchlist">
      <header className="watchlist__header">
        <h2 className="watchlist__title">Watchlist</h2>
        <span className="watchlist__total">{formatUsd(total)}</span>
      </header>

      {entries.length === 0 && (
        <p className="watchlist__empty">
          Nothing tracked yet. Add an amount from the chart panel below.
        </p>
      )}

      <ul className="watchlist__list">
        {entries.map((entry) => {
          const price = priceOf(entry.assetId)
          const value = entryValue(entry, price)
          return (
            <li key={entry.id} className="watchlist__item">
              <img className="watchlist__icon" src={entry.image} alt="" width={22} height={22} />
              <div className="watchlist__info">
                <span className="watchlist__name">
                  {entry.symbol} <span className="watchlist__full">{entry.name}</span>
                </span>
                <label className="watchlist__amount">
                  <input
                    type="number"
                    min="0"
                    step="any"
                    inputMode="decimal"
                    value={entry.amount}
                    onChange={(event) => onUpdate(entry.id, Number(event.target.value))}
                  />
                </label>
              </div>
              <div className="watchlist__side">
                <span className="watchlist__value">{formatUsd(value)}</span>
                <span className="watchlist__price">@ {formatUsd(price)}</span>
              </div>
              <button
                type="button"
                className="watchlist__remove"
                aria-label={`Remove ${entry.name}`}
                onClick={() => onRemove(entry.id)}
              >
                ×
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

export default Watchlist
