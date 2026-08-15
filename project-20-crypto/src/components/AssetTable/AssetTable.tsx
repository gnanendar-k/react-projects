import { useState } from 'react'
import type { MarketAsset } from '../../types'
import { filterAssets, sortAssets } from '../../utils/market'
import type { SortKey } from '../../utils/market'
import { formatCompact, formatPercent, formatPrice } from '../../utils/format'
import './asset-table.css'

interface AssetTableProps {
  assets: MarketAsset[]
  selectedId: string | null
  onSelect: (asset: MarketAsset) => void
}

const COLUMNS: Array<{ key: SortKey; label: string }> = [
  { key: 'marketCap', label: 'Market cap' },
  { key: 'price', label: 'Price' },
  { key: 'change24h', label: '24h' },
  { key: 'volume24h', label: 'Volume' },
]

function percentClass(value: number | null): string {
  if (value === null) return 'asset-table__cell--muted'
  return value >= 0 ? 'asset-table__cell--up' : 'asset-table__cell--down'
}

function AssetTable({ assets, selectedId, onSelect }: AssetTableProps) {
  const [query, setQuery] = useState('')
  const [sortKey, setSortKey] = useState<SortKey>('marketCap')
  const [direction, setDirection] = useState<'asc' | 'desc'>('desc')

  const filtered = filterAssets(assets, query)
  const sorted = sortAssets(filtered, sortKey, direction)

  const toggleSort = (key: SortKey) => {
    if (key === sortKey) {
      setDirection((prev) => (prev === 'desc' ? 'asc' : 'desc'))
    } else {
      setSortKey(key)
      setDirection('desc')
    }
  }

  return (
    <div className="asset-table">
      <input
        type="search"
        className="asset-table__search"
        placeholder="Search coins..."
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      <div className="asset-table__scroller">
        <table className="asset-table__grid">
          <thead>
            <tr>
              <th className="asset-table__rank">#</th>
              <th>Coin</th>
              {COLUMNS.map((column) => (
                <th key={column.key} className="asset-table__num">
                  <button
                    type="button"
                    className="asset-table__sort"
                    onClick={() => toggleSort(column.key)}
                  >
                    {column.label}
                    {sortKey === column.key ? (direction === 'desc' ? ' ↓' : ' ↑') : ''}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sorted.map((asset, index) => (
              <tr
                key={asset.id}
                className={`asset-table__row${asset.id === selectedId ? ' asset-table__row--selected' : ''}`}
                onClick={() => onSelect(asset)}
              >
                <td className="asset-table__rank">{index + 1}</td>
                <td className="asset-table__name">
                  <img
                    className="asset-table__icon"
                    src={asset.image}
                    alt=""
                    loading="lazy"
                    width={22}
                    height={22}
                  />
                  <span className="asset-table__symbol">{asset.symbol}</span>
                  <span className="asset-table__full-name">{asset.name}</span>
                </td>
                <td className="asset-table__num">{formatPrice(asset.price)}</td>
                <td className={`asset-table__num ${percentClass(asset.change24h)}`}>
                  {formatPercent(asset.change24h)}
                </td>
                <td className="asset-table__num">{formatCompact(asset.marketCap)}</td>
                <td className="asset-table__num asset-table__volume">
                  {formatCompact(asset.volume24h)}
                </td>
              </tr>
            ))}
            {sorted.length === 0 && (
              <tr>
                <td colSpan={6} className="asset-table__empty">
                  No coins match &quot;{query}&quot;
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default AssetTable
