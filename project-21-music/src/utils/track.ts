import type { RepeatMode, Track } from '../types'

export function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00'
  const total = Math.round(seconds)
  const minutes = Math.floor(total / 60)
  const rest = total % 60
  return `${minutes}:${String(rest).padStart(2, '0')}`
}

/** Index of the next track in a queue, honoring shuffle/repeat modes. Returns null when playback should stop. */
export function nextIndex(
  queue: Track[],
  currentId: number,
  repeat: RepeatMode,
  shuffle: boolean,
): number | null {
  if (queue.length === 0) return null
  if (repeat === 'one') {
    return queue.findIndex((track) => track.id === currentId)
  }
  const current = queue.findIndex((track) => track.id === currentId)
  if (shuffle) {
    return current < 0 ? 0 : Math.floor(Math.random() * queue.length)
  }
  const next = current + 1
  if (next < queue.length) return next
  return repeat === 'all' ? 0 : null
}

/** Index of the previous track; the same track is reused when a repeat guard is set. */
export function prevIndex(queue: Track[], currentId: number): number {
  const current = queue.findIndex((track) => track.id === currentId)
  if (current <= 0) return Math.max(0, queue.length - 1)
  return current - 1
}

/** Deterministic permutation of [0, length). */
export function shuffleOrder(length: number, seed: number): number[] {
  let state = seed
  const rand = () => {
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  const order = Array.from({ length }, (_, i) => i)
  for (let i = length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[order[i], order[j]] = [order[j], order[i]]
  }
  return order
}

export function filterTracks(tracks: Track[], query: string): Track[] {
  const q = query.trim().toLowerCase()
  if (!q) return tracks
  return tracks.filter((track) =>
    [track.title, track.artist, track.album, track.genre].some((field) =>
      field.toLowerCase().includes(q),
    ),
  )
}

export function toggleId(ids: number[], id: number): number[] {
  return ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id]
}
