# Password Vault

A client-side password manager that encrypts your stored credentials with AES-GCM in the browser, so nothing ever leaves the device.

## Features

- Create and unlock an encrypted vault with a master password (never stored, only used to derive a key)
- Encrypt/decrypt the vault with AES-GCM-256 and PBKDF2-SHA256 (150,000 iterations) via the Web Crypto API (`src/utils/vaultCrypto.ts`)
- Persist the vault as an encrypted blob in `localStorage`; entries are re-encrypted on every change (`src/hooks/useVault.ts`)
- Add, edit, and delete entries (`name`, `username`, `password`, `notes`)
- Generate random passwords with selectable length and character sets (`src/utils/generator.ts`)
- Live password-strength meter based on length and character classes
- Copy username or password to the clipboard with temporary "Copied" feedback (`src/components/EntryList/EntryList.tsx`)
- Reveal/hide password with a masked placeholder (`••••`)
- Search and filter entries by name, username, or notes
- Change the master password and re-encrypt the whole vault
- Lock the vault to drop the decryption key and clear entries

## Run it

```bash
npm install
npm run dev
```

Other scripts: `npm run build` (type-check + Vite build), `npm run lint` (oxlint), `npm run preview`.

## Key files

| Path | What it does |
| --- | --- |
| `src/main.tsx` | Entry point; mounts `<App />` into `#root` |
| `src/App.tsx` | Root component: top-level state, gate/unlocked screens, search, modal wiring |
| `src/hooks/useVault.ts` | Custom hook owning the vault blob, derived key, entries, and persistence |
| `src/utils/vaultCrypto.ts` | Pure Web Crypto helpers: PBKDF2 key derivation, AES-GCM encrypt/decrypt, base64 (de)serialization |
| `src/utils/generator.ts` | `generatePassword()` and `passwordStrength()` |
| `src/types.ts` | Shared types: `VaultEntry`, `VaultEntryInput`, `VaultData`, `VaultBlob` |
| `src/components/UnlockScreen/` | Create-vault / unlock form with validation |
| `src/components/EntryList/` | Entry cards with reveal and copy-to-clipboard |
| `src/components/EntryForm/` | Add/edit modal with password generator and strength meter |
| `src/components/ChangePasswordForm/` | Modal for changing the master password |

## Architecture

`App.tsx` holds UI state and delegates all vault logic to the `useVault()` hook. The hook stores the encrypted blob in `localStorage`, holds the decrypted `CryptoKey` in memory while unlocked, and re-encrypts entries to the blob whenever they change. Components are presentational: they receive props and call callbacks, and all crypto stays isolated in `src/utils/vaultCrypto.ts`.

```
src/
├── main.tsx
├── App.tsx
├── App.css / index.css
├── types.ts
├── hooks/
│   └── useVault.ts
├── utils/
│   ├── generator.ts
│   └── vaultCrypto.ts
└── components/
    ├── UnlockScreen/
    ├── EntryList/
    ├── EntryForm/
    └── ChangePasswordForm/
```

## Docs

See [docs/BUILDING.md](docs/BUILDING.md) for a basics-to-advanced walkthrough of how the app is built.
