import type { Movie } from '../types'

const SEARCH_URL = 'https://itunes.apple.com/search'

interface iTunesResult {
  kind?: string
  trackId: number
  trackName?: string
  trackCensoredName?: string
  releaseDate?: string
  primaryGenreName?: string
  artworkUrl100?: string
  longDescription?: string
  shortDescription?: string
  trackPrice?: number
  currency?: string
  country?: string
  previewUrl?: string
}

interface iTunesResponse {
  results?: iTunesResult[]
}

function hiResArtwork(url: string): string {
  // iTunes serves thumbnails as …/100x100bb.jpg; the same asset exists at
  // other sizes. Fall back to the original if the pattern differs.
  return url.replace('100x100bb', '600x600bb')
}

function mapMovie(item: iTunesResult): Movie {
  return {
    trackId: item.trackId,
    title: item.trackName ?? item.trackCensoredName ?? 'Unknown title',
    year: item.releaseDate ? item.releaseDate.slice(0, 4) : '',
    genre: item.primaryGenreName ?? 'Uncategorised',
    artwork: item.artworkUrl100 ? hiResArtwork(item.artworkUrl100) : '',
    description:
      item.longDescription ?? item.shortDescription ?? 'No description available.',
    price: typeof item.trackPrice === 'number' ? Math.round(item.trackPrice * 100) : null,
    currency: item.currency ?? 'USD',
    country: item.country ?? '',
    previewUrl: item.previewUrl ?? null,
  }
}

/**
 * Searches iTunes for movies. The API mixes all media types in its results,
 * so we filter to feature films, dedupe by id, and return them in order.
 */
export async function searchMovies(query: string, signal?: AbortSignal): Promise<Movie[]> {
  const params = new URLSearchParams({ term: query, limit: '200' })
  const response = await fetch(`${SEARCH_URL}?${params}`, { signal })
  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`)
  }
  const data = (await response.json()) as iTunesResponse

  const seen = new Set<number>()
  const movies: Movie[] = []
  for (const item of data.results ?? []) {
    // The API mixes media types; keep only feature films, deduped by id.
    if (item.kind !== 'feature-movie') continue
    if (seen.has(item.trackId)) continue
    seen.add(item.trackId)
    movies.push(mapMovie(item))
  }
  return movies
}
