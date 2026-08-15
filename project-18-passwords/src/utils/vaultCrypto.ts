import type { VaultBlob, VaultData } from '../types'

export const PBKDF2_ITERATIONS = 150_000

export class VaultError extends Error {}

function bytesToBase64(bytes: Uint8Array<ArrayBuffer>): string {
  let binary = ''
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i])
  return btoa(binary)
}

function base64ToBytes(base64: string): Uint8Array<ArrayBuffer> {
  const binary = atob(base64)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
  return bytes
}

async function deriveKey(
  password: string,
  salt: Uint8Array<ArrayBuffer>,
  iterations: number,
): Promise<CryptoKey> {
  const material = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveKey'],
  )
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations, hash: 'SHA-256' },
    material,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  )
}

async function encryptWithKey(
  key: CryptoKey,
  data: VaultData,
  salt: Uint8Array<ArrayBuffer>,
  iterations: number,
): Promise<VaultBlob> {
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const plaintext = new TextEncoder().encode(JSON.stringify(data))
  const ciphertext = new Uint8Array(
    await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, plaintext),
  )
  return {
    version: 1,
    iterations,
    salt: bytesToBase64(salt),
    iv: bytesToBase64(iv),
    ciphertext: bytesToBase64(ciphertext),
  }
}

export async function createVault(password: string, data: VaultData): Promise<VaultBlob> {
  const salt = crypto.getRandomValues(new Uint8Array(16))
  const key = await deriveKey(password, salt, PBKDF2_ITERATIONS)
  return encryptWithKey(key, data, salt, PBKDF2_ITERATIONS)
}

export async function unlockVault(
  password: string,
  blob: VaultBlob,
): Promise<{ key: CryptoKey; data: VaultData }> {
  const salt = base64ToBytes(blob.salt)
  const key = await deriveKey(password, salt, blob.iterations)
  try {
    const ciphertext = base64ToBytes(blob.ciphertext)
    const iv = base64ToBytes(blob.iv)
    const plaintext = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, ciphertext)
    const data = JSON.parse(new TextDecoder().decode(plaintext)) as VaultData
    return { key, data }
  } catch {
    throw new VaultError('Wrong master password')
  }
}

export async function reencryptVault(
  key: CryptoKey,
  data: VaultData,
  salt: Uint8Array<ArrayBuffer>,
  iterations: number,
): Promise<VaultBlob> {
  return encryptWithKey(key, data, salt, iterations)
}

export function blobParams(blob: VaultBlob): { salt: Uint8Array<ArrayBuffer>; iterations: number } {
  return { salt: base64ToBytes(blob.salt), iterations: blob.iterations }
}
