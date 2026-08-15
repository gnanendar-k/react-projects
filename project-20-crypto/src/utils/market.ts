import type { ChartPoint, PricePoint } from '../types'

export function changePercent(from: number, to: number): number {
  if (!from) return 0
  return ((to - from) / from) * 100
}

/** Price change across a history window: last vs first point. */
export function windowChange(points: PricePoint[]): number {
  if (points.length < 2) return 0
  return changePercent(points[0].price, points[points.length - 1].price)
}

/** Pick at most maxPoints evenly spaced points, always keeping the last one. */
export function downsample(points: PricePoint[], maxPoints: number): PricePoint[] {
  if (points.length <= maxPoints) return points
  const step = points.length / maxPoints
  const out: PricePoint[] = []
  for (let i = 0; i < maxPoints; i++) {
    out.push(points[Math.min(points.length - 1, Math.floor(i * step))])
  }
  out[out.length - 1] = points[points.length - 1]
  return out
}

export function normalizeHistory(points: PricePoint[]): ChartPoint[] {
  return points.map((point) => ({ label: point.timestamp, value: point.price }))
}

export type SortKey = 'marketCap' | 'price' | 'change24h' | 'volume24h'

export function filterAssets<T extends { id: string; name: string; symbol: string }>(
  assets: T[],
  query: string,
): T[] {
  const q = query.trim().toLowerCase()
  if (!q) return assets
  return assets.filter(
    (asset) => asset.name.toLowerCase().includes(q) || asset.symbol.toLowerCase().includes(q),
  )
}

export function sortAssets<
  T extends {
    marketCap: number
    price: number
    change24h: number | null
    volume24h: number
    name: string
  },
>(assets: T[], key: SortKey, direction: 'asc' | 'desc'): T[] {
  const dir = direction === 'asc' ? 1 : -1
  const value = (asset: T): number => {
    switch (key) {
      case 'price':
        return asset.price
      case 'change24h':
        return asset.change24h ?? -Infinity
      case 'volume24h':
        return asset.volume24h
      default:
        return asset.marketCap
    }
  }
  return [...assets].sort((a, b) => {
    const delta = value(a) - value(b)
    return delta !== 0 ? delta * dir : a.name.localeCompare(b.name)
  })
}
