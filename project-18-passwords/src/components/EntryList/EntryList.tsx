import { useEffect, useRef, useState } from 'react'
import type { VaultEntry } from '../../types'
import './entry-list.css'

interface EntryListProps {
  entries: VaultEntry[]
  onEdit: (entry: VaultEntry) => void
  onDelete: (entryId: string) => void
}

type CopyField = 'username' | 'password' | null

function EntryCard({
  entry,
  onEdit,
  onDelete,
}: {
  entry: VaultEntry
  onEdit: (entry: VaultEntry) => void
  onDelete: (entryId: string) => void
}) {
  const [revealed, setRevealed] = useState(false)
  const [copied, setCopied] = useState<CopyField>(null)
  const timerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    }
  }, [])

  const copy = async (text: string, field: Exclude<CopyField, null>) => {
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      // Clipboard unavailable: ignore.
    }
    setCopied(field)
    if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    timerRef.current = window.setTimeout(() => setCopied(null), 1200)
  }

  return (
    <article className="entry-card">
      <header className="entry-card__header">
        <h3 className="entry-card__name">{entry.name}</h3>
        <div className="entry-card__actions">
          <button type="button" className="entry-card__edit" onClick={() => onEdit(entry)}>
            Edit
          </button>
          <button
            type="button"
            className="entry-card__delete"
            aria-label={`Delete ${entry.name}`}
            onClick={() => onDelete(entry.id)}
          >
            ✕
          </button>
        </div>
      </header>

      <div className="entry-card__row">
        <span className="entry-card__row-label">Username</span>
        <span className="entry-card__row-value">{entry.username || '—'}</span>
        {entry.username !== '' && (
          <button
            type="button"
            className="entry-card__copy"
            onClick={() => copy(entry.username, 'username')}
          >
            {copied === 'username' ? 'Copied' : 'Copy'}
          </button>
        )}
      </div>

      <div className="entry-card__row">
        <span className="entry-card__row-label">Password</span>
        <span className="entry-card__row-value entry-card__row-value--mono">
          {revealed ? entry.password : '•'.repeat(Math.min(entry.password.length, 16) || 1)}
        </span>
        <button
          type="button"
          className="entry-card__copy"
          onClick={() => setRevealed((value) => !value)}
        >
          {revealed ? 'Hide' : 'Show'}
        </button>
        <button
          type="button"
          className="entry-card__copy"
          onClick={() => copy(entry.password, 'password')}
        >
          {copied === 'password' ? 'Copied' : 'Copy'}
        </button>
      </div>

      {entry.notes !== '' && <p className="entry-card__notes">{entry.notes}</p>}
    </article>
  )
}

function EntryList({ entries, onEdit, onDelete }: EntryListProps) {
  if (entries.length === 0) {
    return <p className="entry-list__empty">No entries yet. Add one to get started.</p>
  }

  return (
    <div className="entry-list">
      {entries.map((entry) => (
        <EntryCard key={entry.id} entry={entry} onEdit={onEdit} onDelete={onDelete} />
      ))}
    </div>
  )
}

export default EntryList
