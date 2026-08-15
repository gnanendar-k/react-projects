import { useState } from 'react'
import './change-password.css'

interface ChangePasswordFormProps {
  busy: boolean
  error: string
  onChangePassword: (oldPassword: string, newPassword: string) => void
  onCancel: () => void
}

function ChangePasswordForm({ busy, error, onChangePassword, onCancel }: ChangePasswordFormProps) {
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [confirm, setConfirm] = useState('')
  const [touched, setTouched] = useState(false)

  const currentError = current === ''
  const nextError = next.length < 8
  const confirmError = next !== confirm

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    setTouched(true)
    if (currentError || nextError || confirmError) return
    onChangePassword(current, next)
  }

  return (
    <div className="change-password-overlay" role="presentation" onClick={onCancel}>
      <form
        className="change-password"
        role="dialog"
        aria-modal="true"
        aria-label="Change master password"
        onSubmit={handleSubmit}
        onClick={(event) => event.stopPropagation()}
      >
        <h2 className="change-password__title">Change master password</h2>

        <label className="change-password__field">
          <span className="change-password__label">Current password</span>
          <input
            className="change-password__input"
            type="password"
            value={current}
            autoFocus
            onChange={(event) => setCurrent(event.target.value)}
          />
          {touched && currentError && (
            <span className="change-password__error">Enter your current password.</span>
          )}
        </label>

        <label className="change-password__field">
          <span className="change-password__label">New password</span>
          <input
            className="change-password__input"
            type="password"
            value={next}
            placeholder="At least 8 characters"
            onChange={(event) => setNext(event.target.value)}
          />
          {touched && nextError && (
            <span className="change-password__error">Use at least 8 characters.</span>
          )}
        </label>

        <label className="change-password__field">
          <span className="change-password__label">Confirm new password</span>
          <input
            className="change-password__input"
            type="password"
            value={confirm}
            onChange={(event) => setConfirm(event.target.value)}
          />
          {touched && confirmError && (
            <span className="change-password__error">Passwords do not match.</span>
          )}
        </label>

        {error !== '' && <span className="change-password__error">{error}</span>}

        <div className="change-password__actions">
          <button type="button" className="change-password__cancel" onClick={onCancel}>
            Cancel
          </button>
          <button
            type="submit"
            className="change-password__save"
            disabled={busy || current === '' || next === '' || confirm === ''}
          >
            {busy ? 'Working…' : 'Change password'}
          </button>
        </div>
      </form>
    </div>
  )
}

export default ChangePasswordForm
