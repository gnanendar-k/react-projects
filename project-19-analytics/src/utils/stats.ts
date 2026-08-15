import { addDays, dayCountBetween } from './dates'
import type { DailyPoint, DayWindow, Product, ProductDay, RangeId } from '../types'

export const RANGES: Array<{ id: RangeId; label: string }> = [
  { id: '7d', label: '7D' },
  { id: '30d', label: '30D' },
  { id: '90d', label: '90D' },
  { id: 'all', label: 'All' },
]

export function rangeDates(range: RangeId, days: DailyPoint[]): DayWindow {
  const end = days[days.length - 1].date
  if (range === 'all') return { start: days[0].date, end }
  const count = Number(range.slice(0, -1))
  return { start: addDays(end, -(count - 1)), end }
}

export function previousWindow(window: DayWindow): DayWindow {
  const length = dayCountBetween(window.start, window.end)
  return { start: addDays(window.start, -length), end: addDays(window.start, -1) }
}

export interface Totals {
  revenue: number
  orders: number
  visitors: number
  sessions: number
}

export function sumRange(days: DailyPoint[], window: DayWindow): Totals {
  const totals: Totals = { revenue: 0, orders: 0, visitors: 0, sessions: 0 }
  for (const day of days) {
    if (day.date < window.start || day.date > window.end) continue
    totals.revenue += day.revenue
    totals.orders += day.orders
    totals.visitors += day.visitors
    totals.sessions += day.sessions
  }
  return totals
}

export function percentDelta(current: number, previous: number): number {
  if (previous === 0) return 0
  return ((current - previous) / previous) * 100
}

export interface Kpi {
  value: number
  delta: number | null
}

export interface Kpis {
  revenue: Kpi
  orders: Kpi
  visitors: Kpi
  conversion: Kpi
}

export function computeKpis(days: DailyPoint[], range: RangeId): Kpis {
  const window = rangeDates(range, days)
  const current = sumRange(days, window)

  if (range === 'all') {
    const conversion = current.visitors === 0 ? 0 : (current.orders / current.visitors) * 100
    return {
      revenue: { value: current.revenue, delta: null },
      orders: { value: current.orders, delta: null },
      visitors: { value: current.visitors, delta: null },
      conversion: { value: conversion, delta: null },
    }
  }

  const previous = sumRange(days, previousWindow(window))
  const conversionCurrent = current.visitors === 0 ? 0 : (current.orders / current.visitors) * 100
  const conversionPrevious =
    previous.visitors === 0 ? 0 : (previous.orders / previous.visitors) * 100

  return {
    revenue: { value: current.revenue, delta: percentDelta(current.revenue, previous.revenue) },
    orders: { value: current.orders, delta: percentDelta(current.orders, previous.orders) },
    visitors: { value: current.visitors, delta: percentDelta(current.visitors, previous.visitors) },
    conversion: { value: conversionCurrent, delta: percentDelta(conversionCurrent, conversionPrevious) },
  }
}

export function seriesForRange(
  days: DailyPoint[],
  window: DayWindow,
  valueOf: (day: DailyPoint) => number,
): Array<{ date: string; value: number }> {
  return days
    .filter((day) => day.date >= window.start && day.date <= window.end)
    .map((day) => ({ date: day.date, value: valueOf(day) }))
}

export interface ProductAggregate {
  product: Product
  units: number
  revenue: number
}

export function aggregateProducts(
  products: Product[],
  productDays: ProductDay[],
  window: DayWindow,
): ProductAggregate[] {
  const byId = new Map(products.map((product) => [product.id, product]))
  const totals = new Map<string, { units: number; revenue: number }>()

  for (const day of productDays) {
    if (day.date < window.start || day.date > window.end) continue
    const current = totals.get(day.productId) ?? { units: 0, revenue: 0 }
    current.units += day.units
    const product = byId.get(day.productId)
    if (product) current.revenue += day.units * product.price
    totals.set(day.productId, current)
  }

  return [...totals.entries()]
    .map(([productId, total]) => {
      const product = byId.get(productId)
      return product ? { product, ...total } : null
    })
    .filter((row): row is ProductAggregate => row !== null)
    .sort((a, b) => b.revenue - a.revenue)
}

export function revenueByCategory(
  products: Product[],
  productDays: ProductDay[],
  window: DayWindow,
): Array<{ category: string; revenue: number }> {
  const priceById = new Map(products.map((product) => [product.id, product]))
  const totals = new Map<string, number>()

  for (const day of productDays) {
    if (day.date < window.start || day.date > window.end) continue
    const product = priceById.get(day.productId)
    if (!product) continue
    totals.set(product.category, (totals.get(product.category) ?? 0) + day.units * product.price)
  }

  return [...totals.entries()]
    .map(([category, revenue]) => ({ category, revenue }))
    .sort((a, b) => b.revenue - a.revenue)
}
