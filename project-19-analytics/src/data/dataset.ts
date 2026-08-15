import { toDateStr } from '../utils/dates'
import type { DailyPoint, Product, ProductDay } from '../types'

export const CATEGORIES = ['Electronics', 'Clothing', 'Home', 'Food'] as const

export const CATEGORY_COLORS: Record<string, string> = {
  Electronics: '#6366f1',
  Clothing: '#22d3ee',
  Home: '#f59e0b',
  Food: '#ec4899',
}

export const PRODUCTS: Product[] = [
  { id: 'p-earbuds', name: 'Wireless Earbuds', category: 'Electronics', price: 89.99 },
  { id: 'p-speaker', name: 'Smart Speaker', category: 'Electronics', price: 49.99 },
  { id: 'p-hub', name: 'USB-C Hub', category: 'Electronics', price: 29.99 },
  { id: 'p-tee', name: 'Cotton Tee', category: 'Clothing', price: 19.99 },
  { id: 'p-jeans', name: 'Denim Jacket', category: 'Clothing', price: 59.99 },
  { id: 'p-shoes', name: 'Running Shoes', category: 'Clothing', price: 74.99 },
  { id: 'p-mug', name: 'Ceramic Mug', category: 'Home', price: 12.99 },
  { id: 'p-blanket', name: 'Throw Blanket', category: 'Home', price: 34.99 },
  { id: 'p-lamp', name: 'Desk Lamp', category: 'Home', price: 39.99 },
  { id: 'p-coffee', name: 'Coffee Beans', category: 'Food', price: 16.99 },
  { id: 'p-oil', name: 'Olive Oil', category: 'Food', price: 14.99 },
  { id: 'p-choc', name: 'Chocolate Box', category: 'Food', price: 11.99 },
]

function mulberry32(seed: number): () => number {
  let state = seed
  return () => {
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export interface Dataset {
  products: Product[]
  productDays: ProductDay[]
  days: DailyPoint[]
}

/** Deterministic demo data: daily product units drive orders, revenue, and traffic. */
export function buildDataset(seed = 42, dayCount = 240): Dataset {
  const rand = mulberry32(seed)
  const endMs = Date.UTC(2026, 7, 13)
  const baseUnits = new Map<string, number>()
  for (const product of PRODUCTS) {
    baseUnits.set(product.id, 3 + rand() * 12)
  }

  const productDays: ProductDay[] = []
  const days: DailyPoint[] = []

  for (let i = 0; i < dayCount; i++) {
    const date = toDateStr(endMs - (dayCount - 1 - i) * 86_400_000)
    const dayOfWeek = new Date(date + 'T00:00:00Z').getUTCDay()
    const weekendBoost = dayOfWeek === 0 || dayOfWeek === 6 ? 1.3 : 1
    const trend = 1 + (i / dayCount) * 0.6
    const spike = rand() < 0.04 ? 1.5 + rand() * 0.8 : 1
    const factor = weekendBoost * trend * spike

    let dayOrders = 0
    let dayRevenue = 0
    for (const product of PRODUCTS) {
      const units = Math.max(
        0,
        Math.round(baseUnits.get(product.id)! * factor * (0.6 + rand() * 0.8)),
      )
      if (units > 0) productDays.push({ productId: product.id, date, units })
      dayOrders += units
      dayRevenue += units * product.price
    }

    const conversionRate = 0.02 + rand() * 0.02
    const visitors = Math.max(1, Math.round(dayOrders / conversionRate))
    const sessions = Math.round(visitors * (1.05 + rand() * 0.15))

    days.push({
      date,
      orders: dayOrders,
      revenue: Math.round(dayRevenue),
      visitors,
      sessions,
    })
  }

  return { products: PRODUCTS, productDays, days }
}

export const DATASET: Dataset = buildDataset()
