import { useCallback, useEffect, useRef, useState } from 'react'
import type { GlobalStats, MarketAsset } from '../types'
import { fetchGlobalStats, fetchMarketAssets } from '../services/market'

const POLL_MS = 60_000

interface MarketState {
  assets: MarketAsset[]
  global: GlobalStats | null
  loading: boolean
  error: string | null
  lastUpdated: number | null
  refresh: () => Promise<void>
}

export function useMarketData(): MarketState {
  const [assets, setAssets] = useState<MarketAsset[]>([])
  const [global, setGlobal] = useState<GlobalStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [lastUpdated, setLastUpdated] = useState<number | null>(null)
  const active = useRef(true)

  const load = useCallback(async () => {
    if (!active.current) return
    setLoading(true)
    setError(null)
    try {
      const [assetList, stats] = await Promise.all([fetchMarketAssets(20), fetchGlobalStats()])
      if (!active.current) return
      setAssets(assetList)
      setGlobal(stats)
      setLastUpdated(Date.now())
    } catch (err) {
      if (!active.current) return
      setError(err instanceof Error ? err.message : 'Failed to load market data')
    } finally {
      if (active.current) setLoading(false)
    }
  }, [])

  useEffect(() => {
    active.current = true
    void load()

    const interval = window.setInterval(() => {
      void load()
    }, POLL_MS)

    const onVisible = () => {
      if (document.visibilityState === 'visible') void load()
    }
    document.addEventListener('visibilitychange', onVisible)

    return () => {
      active.current = false
      window.clearInterval(interval)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [load])

  return { assets, global, loading, error, lastUpdated, refresh: load }
}
