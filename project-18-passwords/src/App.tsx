import { useCallback, useMemo, useState } from 'react'
import { useVault } from './hooks/useVault'
import type { VaultEntry, VaultEntryInput } from './types'
import UnlockScreen from './components/UnlockScreen/UnlockScreen'
import EntryList from './components/EntryList/EntryList'
import EntryForm from './components/EntryForm/EntryForm'
import ChangePasswordForm from './components/ChangePasswordForm/ChangePasswordForm'
import './app.css'

function App() {
  const vault = useVault()
  const [authError, setAuthError] = useState('')
  const [busy, setBusy] = useState(false)
  const [search, setSearch] = useState('')
  const [entryFormOpen, setEntryFormOpen] = useState(false)
  const [editing, setEditing] = useState<VaultEntry | null>(null)
  const [changeFormOpen, setChangeFormOpen] = useState(false)
  const [changeError, setChangeError] = useState('')
  const [changeBusy, setChangeBusy] = useState(false)

  const mode = vault.blob === null ? 'create' : 'unlock'

  const handleUnlock = useCallback(
    async (password: string) => {
      setBusy(true)
      setAuthError('')
      try {
        await vault.unlock(password)
      } catch (error) {
        setAuthError(error instanceof Error ? error.message : 'Something went wrong')
      } finally {
        setBusy(false)
      }
    },
    [vault],
  )

  const handleCreate = useCallback(
    async (password: string) => {
      setBusy(true)
      setAuthError('')
      try {
        await vault.create(password)
      } catch (error) {
        setAuthError(error instanceof Error ? error.message : 'Something went wrong')
      } finally {
        setBusy(false)
      }
    },
    [vault],
  )

  const handleChangePassword = useCallback(
    async (oldPassword: string, newPassword: string) => {
      setChangeBusy(true)
      setChangeError('')
      try {
        await vault.changeMasterPassword(oldPassword, newPassword)
        setChangeFormOpen(false)
      } catch (error) {
        setChangeError(error instanceof Error ? error.message : 'Something went wrong')
      } finally {
        setChangeBusy(false)
      }
    },
    [vault],
  )

  const handleSaveEntry = useCallback(
    (input: VaultEntryInput) => {
      if (editing) {
        vault.updateEntry(editing.id, input)
      } else {
        vault.addEntry(input)
      }
      setEntryFormOpen(false)
      setEditing(null)
    },
    [vault, editing],
  )

  const query = search.trim().toLowerCase()
  const filtered = useMemo(
    () =>
      vault.entries.filter((entry) => {
        if (query === '') return true
        if (entry.name.toLowerCase().includes(query)) return true
        if (entry.username.toLowerCase().includes(query)) return true
        if (entry.notes.toLowerCase().includes(query)) return true
        return false
      }),
    [vault.entries, query],
  )

  if (!vault.unlocked) {
    return (
      <div className="app">
        <header className="app__header app__header--gate">
          <span className="app__brand">Password Vault</span>
        </header>
        <UnlockScreen
          mode={mode}
          busy={busy}
          error={authError}
          onUnlock={handleUnlock}
          onCreate={handleCreate}
        />
      </div>
    )
  }

  return (
    <div className="app">
      <header className="app__header">
        <span className="app__brand">Password Vault</span>
        <span className="app__count">
          {vault.entries.length} {vault.entries.length === 1 ? 'entry' : 'entries'}
        </span>
        <button
          type="button"
          className="app__header-action"
          onClick={() => setChangeFormOpen(true)}
        >
          Change password
        </button>
        <button type="button" className="app__header-action" onClick={vault.lock}>
          Lock
        </button>
      </header>

      <main className="app__main">
        <div className="app__toolbar">
          <input
            className="app__search"
            type="search"
            value={search}
            placeholder="Search entries…"
            onChange={(event) => setSearch(event.target.value)}
          />
          <button type="button" className="app__new" onClick={() => setEntryFormOpen(true)}>
            + New entry
          </button>
        </div>

        <EntryList
          entries={filtered}
          onEdit={(entry) => {
            setEditing(entry)
            setEntryFormOpen(true)
          }}
          onDelete={vault.removeEntry}
        />

        <p className="app__note">Encrypted in your browser with AES-GCM. Nothing leaves this device.</p>
      </main>

      {entryFormOpen && (
        <EntryForm
          key={editing?.id ?? 'new'}
          initial={editing}
          onSave={handleSaveEntry}
          onCancel={() => {
            setEntryFormOpen(false)
            setEditing(null)
          }}
        />
      )}

      {changeFormOpen && (
        <ChangePasswordForm
          busy={changeBusy}
          error={changeError}
          onChangePassword={handleChangePassword}
          onCancel={() => {
            setChangeFormOpen(false)
            setChangeError('')
          }}
        />
      )}
    </div>
  )
}

export default App
