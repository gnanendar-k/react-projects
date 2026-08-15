export interface Location {
  name: string
  latitude: number
  longitude: number
}

export interface City extends Location {
  country?: string
  admin1?: string
}

export type AsyncStatus = 'idle' | 'loading' | 'success' | 'error'

export interface CurrentWeather {
  temperature: number
  feelsLike: number
  humidity: number
  windSpeed: number
  code: number
  isDay: boolean
}

export interface ForecastDay {
  date: string
  code: number
  max: number
  min: number
  precipitation: number
}

export interface Weather {
  current: CurrentWeather
  forecast: ForecastDay[]
  timezone: string
}
