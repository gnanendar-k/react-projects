import type { RepeatMode, Track } from '../../types'
import { formatDuration } from '../../utils/track'
import './player-bar.css'

interface PlayerBarProps {
  track: Track | null
  isPlaying: boolean
  position: number
  volume: number
  shuffle: boolean
  repeat: RepeatMode
  onTogglePlay: () => void
  onNext: () => void
  onPrev: () => void
  onSeek: (position: number) => void
  onVolume: (volume: number) => void
  onToggleShuffle: () => void
  onCycleRepeat: () => void
  onToggleMute: () => void
}

const REPEAT_LABEL: Record<RepeatMode, string> = {
  off: 'Repeat off',
  all: 'Repeat all',
  one: 'Repeat one',
}

function PlayerBar({
  track,
  isPlaying,
  position,
  volume,
  shuffle,
  repeat,
  onTogglePlay,
  onNext,
  onPrev,
  onSeek,
  onVolume,
  onToggleShuffle,
  onCycleRepeat,
  onToggleMute,
}: PlayerBarProps) {
  const duration = track?.duration ?? 0
  const muted = volume <= 0

  return (
    <footer className="player-bar">
      <div className="player-bar__now">
        {track ? (
          <>
            <span className="player-bar__cover" style={{ background: track.cover }} />
            <div className="player-bar__meta">
              <span className="player-bar__title">{track.title}</span>
              <span className="player-bar__artist">{track.artist}</span>
            </div>
          </>
        ) : (
          <span className="player-bar__placeholder">Nothing playing</span>
        )}
      </div>

      <div className="player-bar__center">
        <div className="player-bar__controls">
          <button
            type="button"
            className={`player-bar__toggle${shuffle ? ' player-bar__toggle--on' : ''}`}
            aria-label="Shuffle"
            aria-pressed={shuffle}
            onClick={onToggleShuffle}
          >
            ⇄
          </button>
          <button type="button" className="player-bar__btn" aria-label="Previous" onClick={onPrev}>
            |‹
          </button>
          <button
            type="button"
            className="player-bar__play"
            aria-label={isPlaying ? 'Pause' : 'Play'}
            onClick={onTogglePlay}
            disabled={track === null}
          >
            {isPlaying ? '❚❚' : '▶'}
          </button>
          <button type="button" className="player-bar__btn" aria-label="Next" onClick={onNext}>
            ›|
          </button>
          <button
            type="button"
            className={`player-bar__toggle${repeat !== 'off' ? ' player-bar__toggle--on' : ''}`}
            aria-label={REPEAT_LABEL[repeat]}
            aria-pressed={repeat !== 'off'}
            onClick={onCycleRepeat}
          >
            {repeat === 'one' ? '①' : '⟳'}
          </button>
        </div>

        <div className="player-bar__seek">
          <span className="player-bar__time">{formatDuration(position)}</span>
          <input
            type="range"
            min={0}
            max={duration || 0}
            step={0.1}
            value={Math.min(position, duration || 0)}
            onChange={(event) => onSeek(Number(event.target.value))}
            disabled={track === null}
            aria-label="Seek"
          />
          <span className="player-bar__time">{formatDuration(duration)}</span>
        </div>
      </div>

      <div className="player-bar__volume">
        <button
          type="button"
          className="player-bar__btn player-bar__mute"
          aria-label={muted ? 'Unmute' : 'Mute'}
          onClick={onToggleMute}
        >
          {muted ? 'Unmute' : 'Mute'}
        </button>
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={muted ? 0 : volume}
          onChange={(event) => onVolume(Number(event.target.value))}
          aria-label="Volume"
        />
      </div>
    </footer>
  )
}

export default PlayerBar
