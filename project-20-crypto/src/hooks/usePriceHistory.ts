import { useCallback, useEffect, useRef, useState } from 'react'
import type { ChartPoint, PricePoint, RangeId } from '../types'
import { RANGE_DAYS, fetchPriceHistory } from '../services/market'
import { downsample, normalizeHistory } from '../utils/market'

interface HistoryState {
  points: ChartPoint[]
  loading: boolean
  error: string | null
  load: (id: string, range: RangeId) => Promise<void>
}

export function usePriceHistory(): HistoryState {
  const [points, setPoints] = useState<ChartPoint[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const seq = useRef(0)

  const load = useCallback(async (id: string, range: RangeId) => {
    const current = ++seq.current
    setLoading(true)
    setError(null)
    try {
      const history: PricePoint[] = await fetchPriceHistory(id, RANGE_DAYS[range])
      if (current !== seq.current) return
      setPoints(normalizeHistory(downsample(history, 130)))
    } catch (err) {
      if (current !== seq.current) return
      setError(err instanceof Error ? err.message : 'Failed to load price history')
    } finally {
      if (current === seq.current) setLoading(false)
    }
  }, [])

  useEffect(() => {
    const seqRef = seq
    return () => {
      seqRef.current++
    }
  }, [])

  return { points, loading, error, load }
}
