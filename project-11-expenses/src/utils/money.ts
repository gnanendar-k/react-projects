export function formatCurrency(cents: number): string {
  const sign = cents < 0 ? '-' : ''
  const abs = Math.abs(cents)
  const dollars = Math.floor(abs / 100)
  const rest = abs % 100
  return `${sign}$${dollars.toLocaleString('en-US')}.${String(rest).padStart(2, '0')}`
}

export function formatCentsDelta(cents: number): string {
  const sign = cents > 0 ? '+' : cents < 0 ? '−' : ''
  return `${sign}${formatCurrency(Math.abs(cents))}`
}

export function parseAmountInput(input: string): number | null {
  const normalized = input.trim().replace(',', '.')
  if (!/^\d+(\.\d{1,2})?$/.test(normalized)) return null
  const [whole, fraction = ''] = normalized.split('.')
  const cents = parseInt(whole, 10) * 100 + parseInt((fraction + '00').slice(0, 2), 10)
  if (!Number.isSafeInteger(cents) || cents <= 0) return null
  return cents
}
