import type { ForecastDay } from '../../types'
import { formatTemp, weatherLabel, weekdayLabel } from '../../utils/weather'
import './Forecast.css'

export interface ForecastProps {
  forecast: ForecastDay[]
}

function Forecast({ forecast }: ForecastProps) {
  return (
    <section className="forecast" aria-labelledby="forecast-title">
      <h2 id="forecast-title" className="forecast__title">
        7-day forecast
      </h2>
      <ul className="forecast__list">
        {forecast.map((day) => (
          <li key={day.date} className="forecast__row">
            <span className="forecast__day">{weekdayLabel(day.date)}</span>
            <span className="forecast__condition">{weatherLabel(day.code)}</span>
            <span className="forecast__precip">
              {day.precipitation > 0 ? `${day.precipitation} mm` : ''}
            </span>
            <span className="forecast__temps">
              <span className="forecast__min">{formatTemp(day.min)}</span>
              <span className="forecast__max">{formatTemp(day.max)}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default Forecast
