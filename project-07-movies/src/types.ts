export interface Movie {
  trackId: number
  title: string
  year: string
  genre: string
  artwork: string
  description: string
  /** Price in cents, or null when not for sale. */
  price: number | null
  currency: string
  country: string
  previewUrl: string | null
}

export type AsyncStatus = 'idle' | 'loading' | 'success' | 'error'
