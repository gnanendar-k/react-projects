export interface GenerateOptions {
  length: number
  lower: boolean
  upper: boolean
  digits: boolean
  symbols: boolean
}

const LOWER = 'abcdefghijklmnopqrstuvwxyz'
const UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
const DIGITS = '0123456789'
const SYMBOLS = '!@#$%^&*()-_=+[]{};:,.<>?/'

export function generatePassword(options: GenerateOptions): string {
  const sets: string[] = []
  if (options.lower) sets.push(LOWER)
  if (options.upper) sets.push(UPPER)
  if (options.digits) sets.push(DIGITS)
  if (options.symbols) sets.push(SYMBOLS)
  if (sets.length === 0) return ''

  const length = Math.max(1, Math.floor(options.length))
  const all = sets.join('')
  const random = crypto.getRandomValues(new Uint8Array(length))
  const chars = Array.from(random, (byte) => all[byte % all.length])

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

  return chars.join('')
}

export interface StrengthResult {
  score: number
  label: string
}

export function passwordStrength(password: string): StrengthResult {
  const classes = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((regex) => regex.test(password))
    .length

  let score = 0
  if (password.length >= 8) score += 1
  if (password.length >= 12) score += 1
  if (password.length >= 16) score += 1
  if (classes >= 3) score += 1

  const labels = ['Very weak', 'Weak', 'Fair', 'Strong', 'Very strong']
  return { score: Math.min(score, 4), label: labels[Math.min(score, 4)] }
}
