export type RangeId = '7d' | '30d' | '90d' | 'all'

export interface Product {
  id: string
  name: string
  category: string
  price: number
}

export interface ProductDay {
  productId: string
  date: string
  units: number
}

export interface DailyPoint {
  date: string
  orders: number
  revenue: number
  visitors: number
  sessions: number
}

export interface ChartPoint {
  date: string
  value: number
}

export interface DayWindow {
  start: string
  end: string
}
