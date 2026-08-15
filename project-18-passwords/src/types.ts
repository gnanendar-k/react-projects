export interface VaultEntry {
  id: string
  name: string
  username: string
  password: string
  notes: string
  createdAt: string
  updatedAt: string
}

export type VaultEntryInput = Pick<VaultEntry, 'name' | 'username' | 'password' | 'notes'>

export interface VaultData {
  version: 1
  entries: VaultEntry[]
}

export interface VaultBlob {
  version: 1
  iterations: number
  salt: string
  iv: string
  ciphertext: string
}
