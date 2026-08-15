import { useCallback, useMemo, useRef, useState } from 'react'
import { LIBRARY, genres } from './data/library'
import { usePlayer } from './hooks/usePlayer'
import { useLocalStorageState } from './hooks/useLocalStorageState'
import { filterTracks, nextIndex, prevIndex, toggleId } from './utils/track'
import type { LibraryView, PlayerSettings, RepeatMode, Track } from './types'
import Sidebar from './components/Sidebar/Sidebar'
import TrackList from './components/TrackList/TrackList'
import PlayerBar from './components/PlayerBar/PlayerBar'
import './App.css'

function viewTitle(view: LibraryView): string {
  if (view.kind === 'favorites') return 'Favorites'
  if (view.kind === 'genre') return view.genre
  return 'All Tracks'
}

function visibleFor(view: LibraryView, query: string, favorites: number[]): Track[] {
  let tracks = filterTracks(LIBRARY, query)
  if (view.kind === 'favorites') {
    tracks = tracks.filter((track) => favorites.includes(track.id))
  } else if (view.kind === 'genre') {
    tracks = tracks.filter((track) => track.genre === view.genre)
  }
  return tracks
}

function App() {
  const [view, setView] = useState<LibraryView>({ kind: 'all' })
  const [query, setQuery] = useState('')
  const [favorites, setFavorites] = useLocalStorageState<number[]>('music-favorites', [])
  const [settings, setSettings] = useLocalStorageState<PlayerSettings>('music-settings', {
    volume: 0.8,
    shuffle: false,
    repeat: 'off',
  })

  const currentIdRef = useRef<number | null>(null)
  const [currentId, setCurrentId] = useState<number | null>(null)
  const setBothCurrent = useCallback((id: number | null) => {
    currentIdRef.current = id
    setCurrentId(id)
  }, [])

  const current: Track | null = LIBRARY.find((track) => track.id === currentId) ?? null
  const queue = useMemo(() => visibleFor(view, query, favorites), [view, query, favorites])

  const onEnded = useCallback(() => {
    const now = currentIdRef.current
    if (now === null) return
    const next = nextIndex(visibleFor(view, query, favorites), now, settings.repeat, settings.shuffle)
    if (next === null) {
      setBothCurrent(null)
      return
    }
    setBothCurrent(visibleFor(view, query, favorites)[next].id)
  }, [view, query, favorites, settings.repeat, settings.shuffle, setBothCurrent])

  const { play, toggle, seek, setVolume, isPlaying, position } = usePlayer(
    onEnded,
    settings.volume,
  )

  const handleNext = useCallback(() => {
    const now = currentIdRef.current
    if (now === null) return
    const next = nextIndex(visibleFor(view, query, favorites), now, settings.repeat, settings.shuffle)
    if (next === null) return
    const track = visibleFor(view, query, favorites)[next]
    setBothCurrent(track.id)
    play(track)
  }, [view, query, favorites, settings.repeat, settings.shuffle, setBothCurrent, play])

  const handlePrev = useCallback(() => {
    const now = currentIdRef.current
    if (now === null) return
    if (position > 3) {
      seek(0)
      return
    }
    const prev = prevIndex(visibleFor(view, query, favorites), now)
    const track = visibleFor(view, query, favorites)[prev]
    setBothCurrent(track.id)
    play(track)
  }, [view, query, favorites, position, seek, setBothCurrent, play])

  function playTrack(track: Track) {
    if (track.id === currentIdRef.current) {
      toggle()
      return
    }
    setBothCurrent(track.id)
    play(track)
  }

  const cycleRepeat = useCallback(() => {
    const order: RepeatMode[] = ['off', 'all', 'one']
    setSettings((prev) => ({
      ...prev,
      repeat: order[(order.indexOf(prev.repeat) + 1) % order.length],
    }))
  }, [setSettings])

  const toggleShuffle = useCallback(() => {
    setSettings((prev) => ({ ...prev, shuffle: !prev.shuffle }))
  }, [setSettings])

  const lastVolume = useRef(settings.volume)
  const toggleMute = useCallback(() => {
    setSettings((prev) => {
      if (prev.volume > 0) {
        lastVolume.current = prev.volume
        setVolume(0)
        return { ...prev, volume: 0 }
      }
      const restored = lastVolume.current || 0.8
      setVolume(restored)
      return { ...prev, volume: restored }
    })
  }, [setVolume, setSettings])

  const handleVolume = useCallback(
    (value: number) => {
      setVolume(value)
      setSettings((prev) => ({ ...prev, volume: value }))
    },
    [setVolume, setSettings],
  )

  return (
    <div className="app">
      <div className="app__body">
        <Sidebar
          view={view}
          trackCount={LIBRARY.length}
          favoriteCount={favorites.length}
          genreCounts={genres(LIBRARY).map((genre) => ({
            genre,
            count: LIBRARY.filter((track) => track.genre === genre).length,
          }))}
          onSelectAll={() => setView({ kind: 'all' })}
          onSelectFavorites={() => setView({ kind: 'favorites' })}
          onSelectGenre={(genre) => setView({ kind: 'genre', genre })}
        />

        <main className="app__content">
          <h1 className="app__heading">{viewTitle(view)}</h1>
          <TrackList
            tracks={queue}
            query={query}
            onQueryChange={setQuery}
            currentId={currentId}
            isPlaying={isPlaying}
            favorites={favorites}
            onToggleFavorite={(id) => setFavorites((prev) => toggleId(prev, id))}
            onPlay={playTrack}
          />
        </main>
      </div>

      <PlayerBar
        track={current}
        isPlaying={isPlaying}
        position={position}
        volume={settings.volume}
        shuffle={settings.shuffle}
        repeat={settings.repeat}
        onTogglePlay={toggle}
        onNext={handleNext}
        onPrev={handlePrev}
        onSeek={seek}
        onVolume={handleVolume}
        onToggleShuffle={toggleShuffle}
        onCycleRepeat={cycleRepeat}
        onToggleMute={toggleMute}
      />
    </div>
  )
}

export default App
