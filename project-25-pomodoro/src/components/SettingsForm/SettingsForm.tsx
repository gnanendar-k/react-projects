import { useState } from 'react'
import type { Settings } from '../../types'
import { DEFAULT_SETTINGS } from '../../types'
import './SettingsForm.css'

interface SettingsFormProps {
  settings: Settings
  onSave: (settings: Settings) => void
  onClose: () => void
}

export function SettingsForm({ settings, onSave, onClose }: SettingsFormProps) {
  const [draft, setDraft] = useState(settings)

  const set = (key: keyof Settings, value: number) => {
    const safe = Number.isFinite(value) ? Math.max(1, Math.round(value)) : 1
    setDraft((prev) => ({ ...prev, [key]: safe }))
  }

  return (
    <div className="overlay" onClick={onClose}>
      <div className="settings" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Timer settings">
        <h2 className="panel__title">Timer settings</h2>
        <label className="field">
          <span>Focus minutes</span>
          <input type="number" min={1} max={180} value={draft.workMinutes} onChange={(e) => set('workMinutes', Number(e.target.value))} />
        </label>
        <label className="field">
          <span>Short break</span>
          <input type="number" min={1} max={60} value={draft.shortBreak} onChange={(e) => set('shortBreak', Number(e.target.value))} />
        </label>
        <label className="field">
          <span>Long break</span>
          <input type="number" min={1} max={90} value={draft.longBreak} onChange={(e) => set('longBreak', Number(e.target.value))} />
        </label>
        <label className="field">
          <span>Long break every</span>
          <input type="number" min={2} max={8} value={draft.longEvery} onChange={(e) => set('longEvery', Number(e.target.value))} />
        </label>
        <div className="settings__actions">
          <button className="btn" onClick={() => setDraft(DEFAULT_SETTINGS)}>
            Reset to 25/5/15
          </button>
          <button className="btn btn--primary" onClick={() => onSave(draft)}>
            Save
          </button>
        </div>
      </div>
    </div>
  )
}
