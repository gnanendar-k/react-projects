export function formatCurrency(cents: number, currency = 'USD'): string {
  return (cents / 100).toLocaleString('en-US', {
    style: 'currency',
    currency,
  })
}

export function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError'
}
