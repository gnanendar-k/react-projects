export interface MarketAsset {
  id: string
  symbol: string
  name: string
  image: string
  price: number
  change1h: number | null
  change24h: number | null
  change7d: number | null
  marketCap: number
  volume24h: number
  high24h: number
  low24h: number
  circulatingSupply: number
}

export interface GlobalStats {
  marketCap: number
  volume24h: number
  change24h: number | null
  btcDominance: number
}

export interface PricePoint {
  timestamp: number
  price: number
}

export interface ChartPoint {
  label: number
  value: number
}

export type RangeId = '1d' | '7d' | '30d' | '90d'

export interface WatchlistEntry {
  id: string
  assetId: string
  symbol: string
  name: string
  image: string
  amount: number
}
