import { useState } from 'react'
import { generatePassword, passwordStrength } from '../../utils/generator'
import type { VaultEntry, VaultEntryInput } from '../../types'
import './entry-form.css'

interface EntryFormProps {
  initial: VaultEntry | null
  onSave: (input: VaultEntryInput) => void
  onCancel: () => void
}

interface GenOptions {
  length: number
  lower: boolean
  upper: boolean
  digits: boolean
  symbols: boolean
}

type BooleanGenKey = 'lower' | 'upper' | 'digits' | 'symbols'

const GEN_SETS: Array<{ key: BooleanGenKey; label: string }> = [
  { key: 'lower', label: 'abc' },
  { key: 'upper', label: 'ABC' },
  { key: 'digits', label: '123' },
  { key: 'symbols', label: '#&!' },
]

function EntryForm({ initial, onSave, onCancel }: EntryFormProps) {
  const [name, setName] = useState(initial?.name ?? '')
  const [username, setUsername] = useState(initial?.username ?? '')
  const [password, setPassword] = useState(initial?.password ?? '')
  const [notes, setNotes] = useState(initial?.notes ?? '')
  const [genOptions, setGenOptions] = useState<GenOptions>({
    length: 16,
    lower: true,
    upper: true,
    digits: true,
    symbols: true,
  })
  const [touched, setTouched] = useState(false)

  const strength = passwordStrength(password)
  const nameError = name.trim() === ''
  const passwordError = password === ''

  const handleGenerate = () => {
    setPassword(generatePassword(genOptions))
  }

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    setTouched(true)
    if (nameError || passwordError) return
    onSave({
      name: name.trim(),
      username: username.trim(),
      password,
      notes: notes.trim(),
    })
  }

  return (
    <div className="entry-form-overlay" role="presentation" onClick={onCancel}>
      <form
        className="entry-form"
        role="dialog"
        aria-modal="true"
        aria-label={initial ? 'Edit entry' : 'New entry'}
        onSubmit={handleSubmit}
        onClick={(event) => event.stopPropagation()}
      >
        <h2 className="entry-form__title">{initial ? 'Edit entry' : 'New entry'}</h2>

        <label className="entry-form__field">
          <span className="entry-form__label">Name</span>
          <input
            className="entry-form__input"
            value={name}
            placeholder="GitHub"
            onChange={(event) => setName(event.target.value)}
          />
          {touched && nameError && <span className="entry-form__error">Name is required.</span>}
        </label>

        <label className="entry-form__field">
          <span className="entry-form__label">Username</span>
          <input
            className="entry-form__input"
            value={username}
            placeholder="you@example.com"
            onChange={(event) => setUsername(event.target.value)}
          />
        </label>

        <label className="entry-form__field">
          <span className="entry-form__label">Password</span>
          <input
            className="entry-form__input entry-form__input--mono"
            value={password}
            placeholder="Enter or generate a password"
            onChange={(event) => setPassword(event.target.value)}
          />
          {touched && passwordError && (
            <span className="entry-form__error">Password is required.</span>
          )}
        </label>

        <div className="entry-form__generator">
          <div className="entry-form__generator-row">
            <span className="entry-form__label">Length</span>
            <input
              className="entry-form__length"
              type="number"
              min={8}
              max={64}
              value={genOptions.length}
              onChange={(event) =>
                setGenOptions((current) => ({
                  ...current,
                  length: Math.max(8, Math.min(64, Number(event.target.value) || 8)),
                }))
              }
            />
            {GEN_SETS.map((set) => (
              <label key={set.key} className="entry-form__set">
                <input
                  type="checkbox"
                  checked={genOptions[set.key]}
                  onChange={(event) =>
                    setGenOptions((current) => ({ ...current, [set.key]: event.target.checked }))
                  }
                />
                {set.label}
              </label>
            ))}
            <button type="button" className="entry-form__generate" onClick={handleGenerate}>
              Generate
            </button>
          </div>
          <div className="entry-form__strength">
            <span className="entry-form__strength-track">
              <span
                className={`entry-form__strength-fill entry-form__strength-fill--${strength.score}`}
                style={{ width: `${(strength.score / 4) * 100}%` }}
              />
            </span>
            <span className="entry-form__strength-label">{strength.label}</span>
          </div>
        </div>

        <label className="entry-form__field">
          <span className="entry-form__label">Notes</span>
          <textarea
            className="entry-form__input entry-form__input--area"
            rows={3}
            value={notes}
            placeholder="Optional notes…"
            onChange={(event) => setNotes(event.target.value)}
          />
        </label>

        <div className="entry-form__actions">
          <button type="button" className="entry-form__cancel" onClick={onCancel}>
            Cancel
          </button>
          <button type="submit" className="entry-form__save">
            {initial ? 'Save changes' : 'Add entry'}
          </button>
        </div>
      </form>
    </div>
  )
}

export default EntryForm
