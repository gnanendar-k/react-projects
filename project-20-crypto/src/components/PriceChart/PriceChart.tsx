import { useEffect } from 'react'
import type { ChartPoint, MarketAsset, RangeId } from '../../types'
import { usePriceHistory } from '../../hooks/usePriceHistory'
import { changePercent } from '../../utils/market'
import { formatDate, formatFullDate, formatPercent, formatPrice, formatTime } from '../../utils/format'
import LineChart from '../LineChart/LineChart'
import './price-chart.css'

interface PriceChartProps {
  asset: MarketAsset
  range: RangeId
  onRangeChange: (range: RangeId) => void
}

const RANGES: Array<{ id: RangeId; label: string }> = [
  { id: '1d', label: '24H' },
  { id: '7d', label: '7D' },
  { id: '30d', label: '1M' },
  { id: '90d', label: '3M' },
]

function trendColor(change: number | null): string {
  if (change === null) return 'var(--text-muted)'
  return change >= 0 ? '#16a34a' : 'var(--danger)'
}

function PriceChart({ asset, range, onRangeChange }: PriceChartProps) {
  const { points, loading, error, load } = usePriceHistory()

  useEffect(() => {
    void load(asset.id, range)
  }, [asset.id, range, load])

  const change =
    points.length >= 2 ? changePercent(points[0].value, points[points.length - 1].value) : 0
  const color = points.length > 1 ? trendColor(change) : 'var(--accent)'
  const formatLabel = (label: number) => (range === '1d' ? formatTime(label) : formatDate(label))
  const lastPoint: ChartPoint | null = points.length > 0 ? points[points.length - 1] : null

  return (
    <section className="price-chart">
      <header className="price-chart__header">
        <div>
          <div className="price-chart__headline">
            <img className="price-chart__icon" src={asset.image} alt="" width={28} height={28} />
            <h2 className="price-chart__title">{asset.name}</h2>
            <span className="price-chart__symbol">{asset.symbol}</span>
          </div>
          <div className="price-chart__price-line">
            <span className="price-chart__price">{formatPrice(lastPoint ? lastPoint.value : asset.price)}</span>
            <span className="price-chart__change" style={{ color }}>
              {formatPercent(change)}
            </span>
            <span className="price-chart__range-label">
              {formatFullDate(points.length > 0 ? points[0].label : Date.now())} –{' '}
              {formatFullDate(points.length > 0 ? lastPoint!.label : Date.now())}
            </span>
          </div>
        </div>
        <div className="price-chart__ranges" role="group" aria-label="Chart range">
          {RANGES.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`price-chart__range${range === item.id ? ' price-chart__range--active' : ''}`}
              onClick={() => onRangeChange(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </header>

      {loading && points.length === 0 && <p className="price-chart__status">Loading chart…</p>}
      {error && <p className="price-chart__status price-chart__status--error">{error}</p>}
      {!loading && !error && points.length > 0 && (
        <LineChart points={points} color={color} formatValue={formatPrice} formatLabel={formatLabel} />
      )}

      <dl className="price-chart__stats">
        <div>
          <dt>Market cap</dt>
          <dd>{formatPrice(asset.marketCap)}</dd>
        </div>
        <div>
          <dt>24h volume</dt>
          <dd>{formatPrice(asset.volume24h)}</dd>
        </div>
        <div>
          <dt>24h high</dt>
          <dd>{formatPrice(asset.high24h)}</dd>
        </div>
        <div>
          <dt>24h low</dt>
          <dd>{formatPrice(asset.low24h)}</dd>
        </div>
        <div>
          <dt>Circulating supply</dt>
          <dd>{asset.circulatingSupply.toLocaleString('en-US')}</dd>
        </div>
      </dl>
    </section>
  )
}

export default PriceChart
