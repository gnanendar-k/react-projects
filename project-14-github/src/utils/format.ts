export function formatCount(n: number): string {
  if (n >= 1_000_000) {
    const value = n / 1_000_000
    return `${value >= 10 ? value.toFixed(0) : value.toFixed(1)}m`
  }
  if (n >= 1_000) {
    const value = n / 1_000
    return `${value >= 10 ? value.toFixed(0) : value.toFixed(1)}k`
  }
  return String(n)
}

export function formatJoined(iso: string): string {
  return new Date(iso).toLocaleDateString([], { month: 'long', year: 'numeric' })
}

export function formatUpdated(iso: string): string {
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / (24 * 60 * 60 * 1000))
  if (days <= 0) return 'today'
  if (days === 1) return 'yesterday'
  if (days < 30) return `${days} days ago`
  if (days < 365) {
    const months = Math.floor(days / 30)
    return `${months} month${months === 1 ? '' : 's'} ago`
  }
  const years = Math.floor(days / 365)
  return `${years} year${years === 1 ? '' : 's'} ago`
}

export function withProtocol(url: string): string {
  if (url === '') return ''
  return /^https?:\/\//i.test(url) ? url : `https://${url}`
}
