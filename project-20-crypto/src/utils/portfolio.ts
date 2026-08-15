import type { WatchlistEntry } from '../types'

export function positionValue(entry: WatchlistEntry, price: number): number {
  return entry.amount * price
}

export function totalValue(entries: WatchlistEntry[], priceOf: (assetId: string) => number): number {
  return entries.reduce((sum, entry) => sum + positionValue(entry, priceOf(entry.assetId)), 0)
}

export function addEntry(entries: WatchlistEntry[], entry: WatchlistEntry): WatchlistEntry[] {
  const existing = entries.find((item) => item.assetId === entry.assetId)
  if (existing) {
    return entries.map((item) =>
      item.assetId === entry.assetId ? { ...item, amount: item.amount + entry.amount } : item,
    )
  }
  return [...entries, entry]
}

export function updateAmount(
  entries: WatchlistEntry[],
  id: string,
  amount: number,
): WatchlistEntry[] {
  return entries.map((entry) => (entry.id === id ? { ...entry, amount } : entry))
}

export function removeEntry(entries: WatchlistEntry[], id: string): WatchlistEntry[] {
  return entries.filter((entry) => entry.id !== id)
}

export function sortEntries(entries: WatchlistEntry[]): WatchlistEntry[] {
  return [...entries].sort((a, b) => a.symbol.localeCompare(b.symbol))
}
