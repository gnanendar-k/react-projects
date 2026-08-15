import { useCallback, useEffect, useRef, useState } from 'react'
import { SynthPlayer } from '../audio/player'
import type { Track } from '../types'

interface PlayerState {
  currentTrack: Track | null
  isPlaying: boolean
  position: number
  play: (track: Track) => void
  toggle: () => void
  seek: (to: number) => void
  setVolume: (value: number) => void
}

export function usePlayer(onEnded: () => void, initialVolume = 0.8): PlayerState {
  const playerRef = useRef<SynthPlayer | null>(null)
  if (playerRef.current === null) playerRef.current = new SynthPlayer()
  const player = playerRef.current

  const [currentTrack, setCurrentTrack] = useState<Track | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [position, setPosition] = useState(0)

  const onEndedRef = useRef(onEnded)
  useEffect(() => {
    onEndedRef.current = onEnded
  }, [onEnded])

  useEffect(() => {
    player.setVolume(initialVolume)
    player.onEnded = () => {
      setIsPlaying(false)
      setPosition(0)
      onEndedRef.current()
    }
    return () => {
      player.destroy()
    }
  }, [player, initialVolume])

  useEffect(() => {
    if (!isPlaying) return
    const id = window.setInterval(() => setPosition(player.position), 250)
    return () => window.clearInterval(id)
  }, [isPlaying, player])

  const play = useCallback(
    (track: Track) => {
      player.play(track)
      setCurrentTrack(track)
      setPosition(0)
      setIsPlaying(true)
    },
    [player],
  )

  const toggle = useCallback(() => {
    if (isPlaying) {
      player.pause()
      setPosition(player.position)
      setIsPlaying(false)
    } else if (currentTrack !== null) {
      player.play(currentTrack, player.position)
      setIsPlaying(true)
    }
  }, [player, isPlaying, currentTrack])

  const seek = useCallback(
    (to: number) => {
      player.seek(to)
      setPosition(player.position)
    },
    [player],
  )

  const setVolume = useCallback(
    (value: number) => {
      player.setVolume(value)
    },
    [player],
  )

  return { currentTrack, isPlaying, position, play, toggle, seek, setVolume }
}
