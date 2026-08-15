import { useEffect, useMemo, useState } from 'react'
import type { MarketAsset, RangeId, WatchlistEntry } from './types'
import { useMarketData } from './hooks/useMarketData'
import { useLocalStorageState } from './hooks/useLocalStorageState'
import { addEntry, removeEntry, sortEntries, updateAmount } from './utils/portfolio'
import Header from './components/Header/Header'
import AssetTable from './components/AssetTable/AssetTable'
import PriceChart from './components/PriceChart/PriceChart'
import AddToWatchlist from './components/AddToWatchlist/AddToWatchlist'
import Watchlist from './components/Watchlist/Watchlist'
import './App.css'
import './components/LineChart/line-chart.css'

function App() {
  const { assets, global, loading, error, lastUpdated, refresh } = useMarketData()
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [range, setRange] = useState<RangeId>('7d')
  const [entries, setEntries] = useLocalStorageState<WatchlistEntry[]>('crypto-watchlist', [])

  useEffect(() => {
    if (selectedId === null && assets.length > 0) {
      setSelectedId(assets[0].id)
    }
  }, [assets, selectedId])

  const selected: MarketAsset | undefined = assets.find((asset) => asset.id === selectedId)

  const priceOf = useMemo(
    () => (assetId: string) => assets.find((asset) => asset.id === assetId)?.price ?? 0,
    [assets],
  )

  const handleAdd = (asset: MarketAsset, amount: number) => {
    const entry: WatchlistEntry = {
      id: `${asset.id}-${Date.now()}`,
      assetId: asset.id,
      symbol: asset.symbol,
      name: asset.name,
      image: asset.image,
      amount,
    }
    setEntries((prev) => sortEntries(addEntry(prev, entry)))
  }

  return (
    <div className="app">
      <Header
        global={global}
        loading={loading}
        error={error}
        lastUpdated={lastUpdated}
        onRefresh={() => void refresh()}
      />

      <main className="app__main">
        <section className="app__left">
          <AssetTable
            assets={assets}
            selectedId={selected ? selected.id : null}
            onSelect={(asset) => {
              setSelectedId(asset.id)
              setRange('7d')
            }}
          />
          {selected ? (
            <>
              <PriceChart asset={selected} range={range} onRangeChange={setRange} />
              <AddToWatchlist asset={selected} onAdd={handleAdd} />
            </>
          ) : (
            <p className="app__status">{loading ? 'Loading market data…' : 'No market data available.'}</p>
          )}
        </section>

        <aside className="app__right">
          <Watchlist
            entries={entries}
            priceOf={priceOf}
            onUpdate={(id, amount) => setEntries((prev) => updateAmount(prev, id, amount))}
            onRemove={(id) => setEntries((prev) => removeEntry(prev, id))}
          />
        </aside>
      </main>
    </div>
  )
}

export default App
