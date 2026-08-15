import type { CSSProperties } from 'react'
import type { Settings } from '../../types'
import type { TimerState } from '../../hooks/useTimer'
import { formatClock, phaseDurationSeconds, phaseLabel } from '../../utils/pomodoro'
import './TimerFace.css'

interface TimerFaceProps {
  state: TimerState
  settings: Settings
  onStart: () => void
  onPause: () => void
  onReset: () => void
  onSkip: () => void
}

export function TimerFace({ state, settings, onStart, onPause, onReset, onSkip }: TimerFaceProps) {
  const { phase, secondsLeft, running, completed } = state
  const duration = phaseDurationSeconds(phase, settings)
  const progress = duration > 0 ? (duration - secondsLeft) / duration : 0
  const cyclePos = completed % settings.longEvery

  return (
    <section className="timer">
      <div
        className={`timer__ring timer__ring--${phase}`}
        style={{ '--progress': `${progress * 360}deg` } as CSSProperties}
      >
        <div className="timer__inner">
          <span className="timer__label">{phaseLabel(phase)}</span>
          <span className={`timer__clock timer__clock--${phase}`}>{formatClock(secondsLeft)}</span>
          <span className="timer__hint">{running ? 'In session' : 'Ready'}</span>
        </div>
      </div>

      <div className="timer__dots" aria-label="pomodoros completed in cycle">
        {Array.from({ length: settings.longEvery }, (_, i) => (
          <span key={i} className={`timer__dot${i < cyclePos ? ' timer__dot--done' : ''}`} />
        ))}
      </div>

      <div className="timer__controls">
        {running ? (
          <button className="btn btn--primary" onClick={onPause}>
            Pause
          </button>
        ) : (
          <button className="btn btn--primary" onClick={onStart}>
            Start
          </button>
        )}
        <button className="btn" onClick={onReset}>
          Reset
        </button>
        <button className="btn" onClick={onSkip}>
          Skip
        </button>
      </div>
    </section>
  )
}
