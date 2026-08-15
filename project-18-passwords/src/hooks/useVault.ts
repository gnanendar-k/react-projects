import { useCallback, useEffect, useRef, useState } from 'react'
import {
  blobParams,
  createVault,
  reencryptVault,
  unlockVault,
  VaultError,
} from '../utils/vaultCrypto'
import type { VaultBlob, VaultEntry, VaultEntryInput } from '../types'

const STORAGE_KEY = 'vault'

function readBlob(): VaultBlob | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw === null) return null
    const parsed = JSON.parse(raw) as VaultBlob
    if (
      !parsed ||
      typeof parsed.ciphertext !== 'string' ||
      typeof parsed.salt !== 'string' ||
      typeof parsed.iv !== 'string'
    ) {
      return null
    }
    return parsed
  } catch {
    return null
  }
}

export function useVault() {
  const [blob, setBlob] = useState<VaultBlob | null>(() => readBlob())
  const [key, setKey] = useState<CryptoKey | null>(null)
  const [entries, setEntries] = useState<VaultEntry[]>([])
  const writeChain = useRef<Promise<void>>(Promise.resolve())
  const paramsRef = useRef<{ salt: Uint8Array<ArrayBuffer>; iterations: number } | null>(null)

  const unlocked = key !== null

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

  useEffect(() => {
    if (!key) return
    const params = paramsRef.current
    if (!params) return
    writeChain.current = writeChain.current.then(async () => {
      const nextBlob = await reencryptVault(
        key,
        { version: 1, entries },
        params.salt,
        params.iterations,
      )
      setBlob(nextBlob)
    })
  }, [key, entries])

  const unlock = useCallback(
    async (password: string) => {
      if (blob === null) throw new VaultError('No vault found')
      const { key: derivedKey, data } = await unlockVault(password, blob)
      paramsRef.current = blobParams(blob)
      setKey(derivedKey)
      setEntries(data.entries)
    },
    [blob],
  )

  const create = useCallback(async (password: string) => {
    const initial: VaultEntry[] = []
    const nextBlob = await createVault(password, { version: 1, entries: initial })
    const { key: derivedKey } = await unlockVault(password, nextBlob)
    paramsRef.current = blobParams(nextBlob)
    setBlob(nextBlob)
    setKey(derivedKey)
    setEntries(initial)
  }, [])

  const lock = useCallback(() => {
    setKey(null)
    setEntries([])
  }, [])

  const changeMasterPassword = useCallback(
    async (oldPassword: string, newPassword: string) => {
      if (blob === null) throw new VaultError('No vault found')
      await unlockVault(oldPassword, blob)
      const nextBlob = await createVault(newPassword, { version: 1, entries })
      const { key: derivedKey } = await unlockVault(newPassword, nextBlob)
      paramsRef.current = blobParams(nextBlob)
      setBlob(nextBlob)
      setKey(derivedKey)
    },
    [blob, entries],
  )

  const addEntry = useCallback((input: VaultEntryInput) => {
    const timestamp = new Date().toISOString()
    const entry: VaultEntry = {
      ...input,
      id: crypto.randomUUID(),
      createdAt: timestamp,
      updatedAt: timestamp,
    }
    setEntries((current) => [...current, entry])
  }, [])

  const updateEntry = useCallback((entryId: string, input: VaultEntryInput) => {
    setEntries((current) =>
      current.map((entry) =>
        entry.id === entryId ? { ...entry, ...input, updatedAt: new Date().toISOString() } : entry,
      ),
    )
  }, [])

  const removeEntry = useCallback((entryId: string) => {
    setEntries((current) => current.filter((entry) => entry.id !== entryId))
  }, [])

  return {
    blob,
    unlocked,
    entries,
    unlock,
    create,
    lock,
    changeMasterPassword,
    addEntry,
    updateEntry,
    removeEntry,
  }
}
