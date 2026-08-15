# Building Password Vault - from basics to advanced

This tutorial walks through how the Password Vault app is built, from the first React component to an encrypted, `localStorage`-backed password manager. Each section explains a concept, shows the real code with its file path, and explains why it is built that way.

What you will learn, mapped to a beginner-to-advanced React roadmap:

- Basic component structure and entry point (Basics)
- State, forms, and event handling (State and interaction)
- Custom hooks, crypto, persistence, and derived data (Deeper patterns)
- How the pieces communicate: props, callbacks, and data flow (Architecture)
- What a natural next step would look like (Taking it further)

## 1. Basics - the foundation

A Vite + React + TypeScript app starts in `src/main.tsx`, which creates the root and renders `<App />`:

```tsx
// src/main.tsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
```

`index.html` is the shell: a `<div id="root">` and the module script, with the title "Password Vault" in the `<head>`.

The root component `src/App.tsx` is a plain function component. Like the rest of the codebase, it uses React 19 with the modern function-component style and no class components:

```tsx
// src/App.tsx
function App() {
  const vault = useVault()
  const [authError, setAuthError] = useState('')
  const [busy, setBusy] = useState(false)
  // ...
}
```

Every component in `src/components/` follows the same pattern: a default-exported function component, props typed with a local `interface`, and a co-located CSS file imported at the top (e.g. `import './unlock-screen.css'`).

One React idiom used throughout: the *derived value*. Instead of storing a flag that must be kept in sync, `App.tsx` computes the current screen mode from real data:

```tsx
// src/App.tsx
const mode = vault.blob === null ? 'create' : 'unlock'
```

If no encrypted blob exists, the user creates a vault; otherwise they unlock one. Nothing extra to synchronize.

## 2. State and interaction

State lives where it is needed. `App.tsx` keeps top-level UI state (search text, which modal is open, busy/error flags), while each form manages its own field state internally.

`src/components/UnlockScreen/UnlockScreen.tsx` shows a common form pattern: track each input with `useState`, validate on submit, and only show errors after the form has been touched:

```tsx
// src/components/UnlockScreen/UnlockScreen.tsx
const [password, setPassword] = useState('')
const [confirm, setConfirm] = useState('')
const [touched, setTouched] = useState(false)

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
```

Key ideas:

- `event.preventDefault()` stops the page reload.
- Errors are derived (not stored), so they can never drift out of date.
- The `touched` flag means "only nag after the user has tried to submit".
- The button is disabled while `busy`, showing "Working..." to indicate an in-flight async operation:

```tsx
// src/components/UnlockScreen/UnlockScreen.tsx
<button type="submit" className="unlock__submit"
  disabled={busy || password === '' || (isCreate && confirm === '')}>
  {busy ? 'Working…' : isCreate ? 'Create vault' : 'Unlock'}
</button>
```

`src/components/EntryForm/EntryForm.tsx` applies the same controlled-input pattern to four fields, seeded from an optional `initial` entry so the same form handles both "New entry" and "Edit entry":

```tsx
// src/components/EntryForm/EntryForm.tsx
const [name, setName] = useState(initial?.name ?? '')
const [username, setUsername] = useState(initial?.username ?? '')
const [password, setPassword] = useState(initial?.password ?? '')
const [notes, setNotes] = useState(initial?.notes ?? '')
```

The modal uses an overlay `<div>` with a click-to-close behavior, plus `role="dialog"` and `aria-modal="true"` for accessibility. The inner form stops propagation so clicking inside does not close it:

```tsx
// src/components/EntryForm/EntryForm.tsx
<div className="entry-form-overlay" role="presentation" onClick={onCancel}>
  <form className="entry-form" role="dialog" aria-modal="true"
    aria-label={initial ? 'Edit entry' : 'New entry'}
    onClick={(event) => event.stopPropagation()}>
```

Modals are conditionally rendered in `App.tsx`, and the `key` prop forces a fresh component (and fresh local state) when switching between new and edit mode:

```tsx
// src/App.tsx
{entryFormOpen && (
  <EntryForm
    key={editing?.id ?? 'new'}
    initial={editing}
    onSave={handleSaveEntry}
    onCancel={() => { setEntryFormOpen(false); setEditing(null) }}
  />
)}
```

## 3. Deeper patterns

### 3.1 A custom hook owns all vault logic

`src/hooks/useVault.ts` centralizes the vault's state machine: an encrypted `blob` (or null), a derived `key` in memory while unlocked, and the decrypted `entries`:

```tsx
// src/hooks/useVault.ts
const [blob, setBlob] = useState<VaultBlob | null>(() => readBlob())
const [key, setKey] = useState<CryptoKey | null>(null)
const [entries, setEntries] = useState<VaultEntry[]>([])

const unlocked = key !== null
```

The lazy initializer `() => readBlob()` reads `localStorage` exactly once, on first render. `readBlob()` validates the parsed JSON so a corrupt vault degrades to "create mode" instead of crashing:

```tsx
// src/hooks/useVault.ts
const parsed = JSON.parse(raw) as VaultBlob
if (!parsed || typeof parsed.ciphertext !== 'string' ||
    typeof parsed.salt !== 'string' || typeof parsed.iv !== 'string') {
  return null
}
```

Persistence is a side effect: whenever the `blob` changes, it is written to (or removed from) `localStorage` under the key `vault`:

```tsx
// src/hooks/useVault.ts
useEffect(() => {
  try {
    if (blob === null) {
      localStorage.removeItem(STORAGE_KEY)
    } else {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(blob))
    }
  } catch {
    // Storage unavailable: fail silently.
  }
}, [blob])
```

### 3.2 Real crypto with the Web Crypto API

All cryptography lives in `src/utils/vaultCrypto.ts`. The master password is never stored; it is turned into an AES-GCM key with PBKDF2:

```ts
// src/utils/vaultCrypto.ts
async function deriveKey(password, salt, iterations): Promise<CryptoKey> {
  const material = await crypto.subtle.importKey('raw', new TextEncoder().encode(password),
    'PBKDF2', false, ['deriveKey'])
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations, hash: 'SHA-256' },
    material,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  )
}
```

Encryption takes the JSON `VaultData` and produces a `VaultBlob` (`version`, `iterations`, `salt`, `iv`, `ciphertext`) with a fresh random 12-byte IV per call:

```ts
// src/utils/vaultCrypto.ts
const iv = crypto.getRandomValues(new Uint8Array(12))
const plaintext = new TextEncoder().encode(JSON.stringify(data))
const ciphertext = new Uint8Array(
  await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, plaintext),
)
```

Decryption is the inverse, and a failed attempt (wrong password) is normalized to a typed `VaultError` with a user-friendly message:

```ts
// src/utils/vaultCrypto.ts
} catch {
  throw new VaultError('Wrong master password')
}
```

`App.tsx` uses this to show the message in the unlock screen: `setAuthError(error instanceof Error ? error.message : 'Something went wrong')`.

### 3.3 Re-encrypting on every change

Because the decrypted entries must never be stored, every mutation re-encrypts the entries into a fresh blob. `useVault.ts` chains these writes so rapid edits cannot race:

```ts
// src/hooks/useVault.ts
useEffect(() => {
  if (!key) return
  const params = paramsRef.current
  if (!params) return
  writeChain.current = writeChain.current.then(async () => {
    const nextBlob = await reencryptVault(
      key, { version: 1, entries }, params.salt, params.iterations,
    )
    setBlob(nextBlob)
  })
}, [key, entries])
```

The salt and iteration count are reused (kept in `paramsRef`) so a change of one entry does not need a fresh PBKDF2 salt. `writeChain` (a `useRef` holding a promise) serializes writes so overlapping edits each produce a blob from the latest entries.

### 3.4 Random password generation

`src/utils/generator.ts` builds a password from the enabled character sets using `crypto.getRandomValues` (never `Math.random`):

```ts
// src/utils/generator.ts
const length = Math.max(1, Math.floor(options.length))
const all = sets.join('')
const random = crypto.getRandomValues(new Uint8Array(length))
const chars = Array.from(random, (byte) => all[byte % all.length])
```

It then guarantees at least one character from each selected set, and finally shuffles with a Fisher-Yates loop using fresh random 32-bit values:

```ts
// src/utils/generator.ts
for (let i = 0; i < sets.length && i < length; i++) {
  const setChars = sets[i]
  chars[i] = setChars[random[i] % setChars.length]
}

for (let i = length - 1; i > 0; i--) {
  const j = crypto.getRandomValues(new Uint32Array(1))[0] % (i + 1)
  const swap = chars[i]
  chars[i] = chars[j]
  chars[j] = swap
}
```

`EntryForm.tsx` wires this to a small generator panel with a length input (clamped 8-64) and one checkbox per character set, calling `setPassword(generatePassword(genOptions))` from the Generate button.

### 3.5 Derived strength meter

Strength is not stored; it is computed from the current password on every render. The score adds points for length thresholds and for having at least 3 character classes:

```ts
// src/utils/generator.ts
export function passwordStrength(password: string): StrengthResult {
  const classes = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((regex) => regex.test(password)).length
  let score = 0
  if (password.length >= 8) score += 1
  if (password.length >= 12) score += 1
  if (password.length >= 16) score += 1
  if (classes >= 3) score += 1
  const labels = ['Very weak', 'Weak', 'Fair', 'Strong', 'Very strong']
  return { score: Math.min(score, 4), label: labels[Math.min(score, 4)] }
}
```

`EntryForm.tsx` consumes it directly and uses `score / 4` for the meter fill width, plus a class per score level for color:

```tsx
// src/components/EntryForm/EntryForm.tsx
const strength = passwordStrength(password)
// ...
<span className={`entry-form__strength-fill entry-form__strength-fill--${strength.score}`}
  style={{ width: `${(strength.score / 4) * 100}%` }} />
```

### 3.6 Copy to clipboard with feedback

`src/components/EntryList/EntryList.tsx` copies with `navigator.clipboard.writeText` and shows "Copied" for 1200 ms, clearing any previous timer:

```tsx
// src/components/EntryList/EntryList.tsx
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
```

A cleanup effect in `EntryCard` clears the timer when the card unmounts, which is good hygiene so a stale timeout never sets state on an unmounted component:

```tsx
// src/components/EntryList/EntryList.tsx
useEffect(() => {
  return () => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current)
  }
}, [])
```

The same card handles password reveal/hide with masked dots, rendered purely from state:

```tsx
// src/components/EntryList/EntryList.tsx
{revealed ? entry.password : '•'.repeat(Math.min(entry.password.length, 16) || 1)}
```

### 3.7 Search without extra state

Search derives a filtered list with `useMemo`, so it only recomputes when the query or entries actually change. Empty query returns everything; otherwise it matches name, username, or notes:

```tsx
// src/App.tsx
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
```

## 4. Architecture and data flow

Data flows one way: down via props, up via callbacks.

- `App.tsx` is the orchestrator. It owns UI state, calls `useVault()`, renders one of two trees (`UnlockScreen` when locked, the entry UI when unlocked), and opens modals by setting state.
- `useVault()` is the single source of truth for vault data. Its callbacks (`unlock`, `create`, `lock`, `changeMasterPassword`, `addEntry`, `updateEntry`, `removeEntry`) are exposed to `App.tsx`, which wraps them for error handling and passes them to presentational components.
- Components never touch crypto or `localStorage`. `UnlockScreen` receives `onUnlock`/`onCreate`; `EntryList` receives `onEdit`/`onDelete`; `EntryForm` receives `onSave`/`onCancel`.

The handlers in `App.tsx` use `useCallback` with the right dependencies so their identities stay stable between renders, and async work is wrapped in try/catch/finally to set `busy` and surface errors:

```tsx
// src/App.tsx
const handleUnlock = useCallback(async (password: string) => {
  setBusy(true)
  setAuthError('')
  try {
    await vault.unlock(password)
  } catch (error) {
    setAuthError(error instanceof Error ? error.message : 'Something went wrong')
  } finally {
    setBusy(false)
  }
}, [vault])
```

Key architectural decisions to copy:

- **Crypto is isolated** in `src/utils/vaultCrypto.ts`, so it can be reasoned about independently of the UI.
- **The key is only in memory.** `lock` drops it (`setKey(null); setEntries([])`), and the encrypted blob in `localStorage` is unusable without it.
- **Validation is derived**, not duplicated, across all three forms.
- **Shared types** in `src/types.ts` (`VaultEntry`, `VaultData`, `VaultBlob`) keep the hook, the crypto utils, and the components in agreement.

## 5. Taking it further

Honest next steps based on what this codebase already does, without inventing patterns it does not have:

- **Storage upgrade.** `useVault.ts` writes a single `vault` key to `localStorage`. You could add backup/restore of the `VaultBlob` JSON, or `navigator.storage.persist()` to guard against eviction.
- **Password generator UI.** The generator options live in `EntryForm` and always use default sets. A dedicated generator screen or per-entry saved options would reuse `generatePassword` unchanged.
- **Unlock on blur / idle lock.** `App.tsx` already knows `vault.unlocked` and has a `lock()` callback; an inactivity timer would just call `vault.lock()`.
- **Async state shape.** `busy`/`error` pairs are passed around as props. Extracting a `useAsync`-style hook or a reducer would remove the duplication between the unlock, create, and change-password handlers.
- **Faster PBKDF2.** `PBKDF2_ITERATIONS` in `vaultCrypto.ts` is a single constant; Argon2 or WebAuthn unlock would be a natural (larger) follow-up project.
- **Testing.** There is no test script in `package.json`. The pure functions in `src/utils/` (especially `generatePassword` and `passwordStrength`) are ideal first candidates for unit tests.
