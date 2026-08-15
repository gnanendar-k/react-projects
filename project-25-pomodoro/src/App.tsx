import { useCallback, useMemo, useState } from 'react'
import type { FocusLog, Phase, Settings } from './types'
import { DEFAULT_SETTINGS } from './types'
import { todayKey } from './utils/dates'
import { chartData, recordDay } from './utils/pomodoro'
import { buildSeedLog } from './data/seed'
import { useLocalStorageState } from './hooks/useLocalStorageState'
import { useTimer } from './hooks/useTimer'
import { playChime } from './audio/chimes'
import { TimerFace } from './components/TimerFace/TimerFace'
import { FocusChart } from './components/FocusChart/FocusChart'
import { StatsPanel } from './components/StatsPanel/StatsPanel'
import { SettingsForm } from './components/SettingsForm/SettingsForm'
import './App.css'

export default function App() {
  const [settings, setSettings] = useLocalStorageState<Settings>('pomodoro-settings', DEFAULT_SETTINGS)
  const [log, setLog] = useLocalStorageState<FocusLog>('pomodoro-log', () => buildSeedLog())
  const [showSettings, setShowSettings] = useState(false)

  const handlePhaseComplete = useCallback(
    (phase: Phase) => {
      playChime(phase === 'work' ? 'work' : 'break')
      if (phase === 'work') {
        const today = todayKey()
        setLog((prev) => recordDay(prev, today, settings.workMinutes, 1))
      }
    },
    [settings.workMinutes, setLog],
  )

  const { state, start, pause, reset, skip } = useTimer(settings, handlePhaseComplete)
  const today = useMemo(() => todayKey(), [])
  const chart = useMemo(() => chartData(log, today, 14), [log, today])

  return (
    <div className="app">
      <header className="app__header">
        <div>
          <h1 className="app__title">Pomodoro Timer</h1>
          <p className="app__subtitle">
            {settings.workMinutes} / {settings.shortBreak} / {settings.longBreak} · long every {settings.longEvery}
          </p>
        </div>
        <button className="btn" onClick={() => setShowSettings(true)}>
          Settings
        </button>
      </header>

      <main className="app__main">
        <div className="app__left">
          <TimerFace state={state} settings={settings} onStart={start} onPause={pause} onReset={reset} onSkip={skip} />
        </div>
        <div className="app__right">
          <StatsPanel log={log} today={today} />
          <FocusChart data={chart} today={today} />
        </div>
      </main>

      {showSettings && (
        <SettingsForm settings={settings} onSave={(next) => { setSettings(next); setShowSettings(false) }} onClose={() => setShowSettings(false)} />
      )}
    </div>
  )
}
