import { composeTrack } from '../audio/synth'
import type { Track } from '../types'

const COVERS = ['#6366f1', '#22d3ee', '#f59e0b', '#ec4899', '#10b981', '#8b5cf6', '#f43f5e', '#14b8a6', '#eab308', '#3b82f6']

interface SeedTrack {
  title: string
  artist: string
  album: string
  genre: string
  year: number
}

const SEED_TRACKS: SeedTrack[] = [
  { title: 'Neon Skyline', artist: 'Lunar Circuit', album: 'Midnight Frequencies', genre: 'Synthwave', year: 2024 },
  { title: 'Glass Horizon', artist: 'Lunar Circuit', album: 'Midnight Frequencies', genre: 'Synthwave', year: 2024 },
  { title: 'Tide Pools', artist: 'Vela March', album: 'Salt & Static', genre: 'Chill', year: 2023 },
  { title: 'Paper Lanterns', artist: 'Vela March', album: 'Salt & Static', genre: 'Chill', year: 2023 },
  { title: 'Cinder Blocks', artist: 'Iron Grove', album: 'Rough Cement', genre: 'Indie', year: 2022 },
  { title: 'Porch Light', artist: 'Iron Grove', album: 'Rough Cement', genre: 'Indie', year: 2022 },
  { title: 'Afterglow', artist: 'Nightprint', album: 'Slow Burn', genre: 'Ambient', year: 2025 },
  { title: 'Static Bloom', artist: 'Nightprint', album: 'Slow Burn', genre: 'Ambient', year: 2025 },
  { title: 'Corridor Nine', artist: 'Flux Pavilion Radio', album: 'Gridlock', genre: 'Electronic', year: 2024 },
  { title: 'Low Orbit', artist: 'Flux Pavilion Radio', album: 'Gridlock', genre: 'Electronic', year: 2024 },
  { title: 'Honeydew', artist: 'Mild Weather', album: 'Soft Focus', genre: 'Chill', year: 2023 },
  { title: 'Sunday Cartoon', artist: 'Mild Weather', album: 'Soft Focus', genre: 'Chill', year: 2023 },
  { title: 'Brass Tacks', artist: 'The Analogues', album: 'Straight Lines', genre: 'House', year: 2021 },
  { title: 'Drop Ceiling', artist: 'The Analogues', album: 'Straight Lines', genre: 'House', year: 2021 },
  { title: 'Copper Ridge', artist: 'Sunbear', album: 'Fur & Foliage', genre: 'Indie', year: 2022 },
  { title: 'Wild Season', artist: 'Sunbear', album: 'Fur & Foliage', genre: 'Indie', year: 2022 },
]

export function buildLibrary(): Track[] {
  return SEED_TRACKS.map((track, index) => ({
    ...track,
    id: index,
    seed: 100 + index,
    duration: composeTrack(100 + index).duration,
    cover: COVERS[index % COVERS.length],
  }))
}

export const LIBRARY: Track[] = buildLibrary()

export function genres(tracks: Track[]): string[] {
  return [...new Set(tracks.map((track) => track.genre))].sort()
}
