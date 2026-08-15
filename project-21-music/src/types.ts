export interface Track {
  id: number
  title: string
  artist: string
  album: string
  genre: string
  year: number
  duration: number
  seed: number
  cover: string
}

export type RepeatMode = 'off' | 'all' | 'one'

export interface PlayerSettings {
  volume: number
  shuffle: boolean
  repeat: RepeatMode
}

export type LibraryView = { kind: 'all' } | { kind: 'favorites' } | { kind: 'genre'; genre: string }
