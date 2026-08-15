import type { GlobalStats, MarketAsset, PricePoint } from '../types'

const BASE = 'https://api.coingecko.com/api/v3'

interface CoinGeckoMarket {
  id: string
  symbol: string
  name: string
  image: string
  current_price: number | null
  price_change_percentage_1h_in_currency: number | null
  price_change_percentage_24h_in_currency: number | null
  price_change_percentage_7d_in_currency: number | null
  market_cap: number | null
  total_volume: number | null
  high_24h: number | null
  low_24h: number | null
  circulating_supply: number | null
}

interface CoinGeckoPoint {
  prices: [number, number][]
}

interface CoinGeckoGlobal {
  data: {
    total_market_cap: { usd: number | null }
    total_volume: { usd: number | null }
    market_cap_change_percentage_24h_usd: number | null
    market_cap_percentage: { btc: number | null }
  }
}

async function getJson<T>(url: string): Promise<T> {
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 15000)
  try {
    const response = await fetch(url, { signal: controller.signal })
    if (!response.ok) {
      throw new Error(`Request failed (${response.status})`)
    }
    return (await response.json()) as T
  } finally {
    clearTimeout(timeout)
  }
}

function toAsset(item: CoinGeckoMarket): MarketAsset {
  return {
    id: item.id,
    symbol: item.symbol.toUpperCase(),
    name: item.name,
    image: item.image,
    price: item.current_price ?? 0,
    change1h: item.price_change_percentage_1h_in_currency,
    change24h: item.price_change_percentage_24h_in_currency,
    change7d: item.price_change_percentage_7d_in_currency,
    marketCap: item.market_cap ?? 0,
    volume24h: item.total_volume ?? 0,
    high24h: item.high_24h ?? 0,
    low24h: item.low_24h ?? 0,
    circulatingSupply: item.circulating_supply ?? 0,
  }
}

export async function fetchMarketAssets(perPage = 20): Promise<MarketAsset[]> {
  const params = new URLSearchParams({
    vs_currency: 'usd',
    order: 'market_cap_desc',
    per_page: String(perPage),
    page: '1',
    sparkline: 'false',
    price_change_percentage: '1h,24h,7d',
  })
  const items = await getJson<CoinGeckoMarket[]>(`${BASE}/coins/markets?${params}`)
  return items.map(toAsset)
}

export const RANGE_DAYS: Record<string, number> = {
  '1d': 1,
  '7d': 7,
  '30d': 30,
  '90d': 90,
}

export async function fetchPriceHistory(id: string, days: number): Promise<PricePoint[]> {
  const params = new URLSearchParams({ vs_currency: 'usd', days: String(days) })
  const data = await getJson<CoinGeckoPoint>(`${BASE}/coins/${id}/market_chart?${params}`)
  return data.prices.map(([timestamp, price]) => ({ timestamp, price }))
}

export async function fetchGlobalStats(): Promise<GlobalStats> {
  const data = await getJson<CoinGeckoGlobal>(`${BASE}/global`)
  return {
    marketCap: data.data.total_market_cap.usd ?? 0,
    volume24h: data.data.total_volume.usd ?? 0,
    change24h: data.data.market_cap_change_percentage_24h_usd,
    btcDominance: data.data.market_cap_percentage.btc ?? 0,
  }
}
