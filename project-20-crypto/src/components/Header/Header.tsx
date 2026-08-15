import type { GlobalStats } from '../../types'
import { formatCompact, formatLastUpdated, formatPercent } from '../../utils/format'
import './header.css'

interface HeaderProps {
  global: GlobalStats | null
  loading: boolean
  error: string | null
  lastUpdated: number | null
  onRefresh: () => void
}

function Header({ global, loading, error, lastUpdated, onRefresh }: HeaderProps) {
  return (
    <header className="header">
      <div className="header__brand">
        <span className="header__logo">₿</span>
        <div>
          <h1 className="header__title">Crypto Tracker</h1>
          <p className="header__subtitle">Live prices from CoinGecko</p>
        </div>
      </div>

      {global && (
        <dl className="header__stats">
          <div>
            <dt>Market cap</dt>
            <dd>{formatCompact(global.marketCap)}</dd>
          </div>
          <div>
            <dt>24h change</dt>
            <dd
              className={
                global.change24h === null
                  ? 'header__muted'
                  : global.change24h >= 0
                    ? 'header__up'
                    : 'header__down'
              }
            >
              {formatPercent(global.change24h)}
            </dd>
          </div>
          <div>
            <dt>BTC share</dt>
            <dd>{global.btcDominance.toFixed(1)}%</dd>
          </div>
        </dl>
      )}

      <div className="header__actions">
        <span className="header__updated">
          {lastUpdated ? `Updated ${formatLastUpdated(lastUpdated)}` : ''}
          {loading ? ' · refreshing…' : ''}
        </span>
        <button type="button" className="header__refresh" onClick={onRefresh} disabled={loading}>
          Refresh
        </button>
      </div>

      {error && <p className="header__error">{error}</p>}
    </header>
  )
}

export default Header
