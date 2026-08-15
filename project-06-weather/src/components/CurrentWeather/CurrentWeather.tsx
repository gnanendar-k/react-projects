import type { Location, Weather } from '../../types'
import { formatTemp, weatherLabel } from '../../utils/weather'
import './CurrentWeather.css'

export interface CurrentWeatherProps {
  location: Location
  weather: Weather
}

function CurrentWeather({ location, weather }: CurrentWeatherProps) {
  const { current } = weather

  return (
    <section className="current-weather" aria-labelledby="current-title">
      <div className="current-weather__header">
        <h2 id="current-title" className="current-weather__location">
          {location.name}
        </h2>
        <span className="current-weather__condition">{weatherLabel(current.code)}</span>
      </div>

      <div className="current-weather__main">
        <span className="current-weather__temp">
          {formatTemp(current.temperature)}
        </span>
        <div className="current-weather__meta">
          <span>{current.isDay ? 'Day' : 'Night'}</span>
          <span>Feels like {formatTemp(current.feelsLike)}</span>
        </div>
      </div>

      <dl className="current-weather__stats">
        <div>
          <dt>Humidity</dt>
          <dd>{current.humidity}%</dd>
        </div>
        <div>
          <dt>Wind</dt>
          <dd>{current.windSpeed} km/h</dd>
        </div>
        <div>
          <dt>Timezone</dt>
          <dd>{weather.timezone}</dd>
        </div>
      </dl>
    </section>
  )
}

export default CurrentWeather
