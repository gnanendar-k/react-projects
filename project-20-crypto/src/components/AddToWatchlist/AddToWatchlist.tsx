import { useState } from 'react'
import type { MarketAsset } from '../../types'
import './add-to-watchlist.css'

interface AddToWatchlistProps {
  asset: MarketAsset
  onAdd: (asset: MarketAsset, amount: number) => void
}

function AddToWatchlist({ asset, onAdd }: AddToWatchlistProps) {
  const [amount, setAmount] = useState('')

  const parsed = Number(amount)
  const valid = amount.trim() !== '' && Number.isFinite(parsed) && parsed > 0

  const submit = () => {
    if (!valid) return
    onAdd(asset, parsed)
    setAmount('')
  }

  return (
    <form
      className="add-to-watchlist"
      onSubmit={(event) => {
        event.preventDefault()
        submit()
      }}
    >
      <label className="add-to-watchlist__label" htmlFor="holdings-amount">
        Holdings of {asset.symbol}
      </label>
      <div className="add-to-watchlist__row">
        <input
          id="holdings-amount"
          className="add-to-watchlist__input"
          type="number"
          min="0"
          step="any"
          inputMode="decimal"
          placeholder="0.0"
          value={amount}
          onChange={(event) => setAmount(event.target.value)}
        />
        <button type="submit" className="add-to-watchlist__button" disabled={!valid}>
          Track
        </button>
      </div>
    </form>
  )
}

export default AddToWatchlist
