import { useState } from 'react'
import './unlock-screen.css'

interface UnlockScreenProps {
  mode: 'create' | 'unlock'
  busy: boolean
  error: string
  onUnlock: (password: string) => void
  onCreate: (password: string) => void
}

function UnlockScreen({ mode, busy, error, onUnlock, onCreate }: UnlockScreenProps) {
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [show, setShow] = useState(false)
  const [touched, setTouched] = useState(false)

  const isCreate = mode === 'create'
  const passwordError = password.length < 8
  const confirmError = password !== confirm

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    setTouched(true)
    if (passwordError || (isCreate && confirmError)) return
    if (isCreate) {
      onCreate(password)
    } else {
      onUnlock(password)
    }
  }

  return (
    <div className="unlock">
      <div className="unlock__card">
        <h1 className="unlock__title">{isCreate ? 'Create your vault' : 'Unlock your vault'}</h1>
        <p className="unlock__subtitle">
          {isCreate
            ? 'Set a master password. It is never stored — it only unlocks your encrypted data.'
            : 'Your passwords are encrypted. Enter your master password to continue.'}
        </p>

        <form className="unlock__form" onSubmit={handleSubmit}>
          <label className="unlock__field">
            <span className="unlock__label">Master password</span>
            <input
              className="unlock__input"
              type={show ? 'text' : 'password'}
              value={password}
              autoFocus
              placeholder="At least 8 characters"
              onChange={(event) => setPassword(event.target.value)}
            />
          </label>

          {isCreate && (
            <label className="unlock__field">
              <span className="unlock__label">Confirm password</span>
              <input
                className="unlock__input"
                type={show ? 'text' : 'password'}
                value={confirm}
                placeholder="Repeat your master password"
                onChange={(event) => setConfirm(event.target.value)}
              />
            </label>
          )}

          <label className="unlock__show">
            <input type="checkbox" checked={show} onChange={(event) => setShow(event.target.checked)} />
            Show password
          </label>

          {touched && passwordError && (
            <span className="unlock__error">Use at least 8 characters.</span>
          )}
          {touched && isCreate && confirmError && (
            <span className="unlock__error">Passwords do not match.</span>
          )}
          {error !== '' && <span className="unlock__error">{error}</span>}

          <button
            type="submit"
            className="unlock__submit"
            disabled={busy || password === '' || (isCreate && confirm === '')}
          >
            {busy ? 'Working…' : isCreate ? 'Create vault' : 'Unlock'}
          </button>
        </form>
      </div>
    </div>
  )
}

export default UnlockScreen
