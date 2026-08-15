import { useState } from 'react'
import type { City, Location } from '../../types'
import { useWeather } from '../../hooks/useWeather'
import { useCitySearch } from '../../hooks/useCitySearch'
import { useLocalStorageState } from '../../hooks/useLocalStorageState'
import SearchBar from '../SearchBar/SearchBar'
import SearchResults from '../SearchResults/SearchResults'
import RecentSearches from '../RecentSearches/RecentSearches'
import CurrentWeather from '../CurrentWeather/CurrentWeather'
import Forecast from '../Forecast/Forecast'
import './weather-app.css'

const MAX_RECENT = 6

function WeatherApp() {
  const [selectedLocation, setSelectedLocation] = useState<Location | null>(null)
  const [recent, setRecent] = useLocalStorageState<Location[]>('recent-searches', [])
  const [locating, setLocating] = useState(false)
  const [locateError, setLocateError] = useState<string | null>(null)

  const citySearch = useCitySearch()
  const weatherState = useWeather(selectedLocation)

  function addRecent(location: Location) {
    setRecent((current) => [
      location,
      ...current.filter(
        (existing) =>
          existing.latitude !== location.latitude ||
          existing.longitude !== location.longitude,
      ),
    ].slice(0, MAX_RECENT))
  }

  function selectLocation(location: Location) {
    setSelectedLocation(location)
    setLocateError(null)
    addRecent(location)
  }

  function handleSelectCity(city: City) {
    const location: Location = {
      name: [city.name, city.admin1].filter(Boolean).join(', '),
      latitude: city.latitude,
      longitude: city.longitude,
    }
    selectLocation(location)
  }

  function handleLocate() {
    if (!('geolocation' in navigator)) {
      setLocateError('Geolocation is not supported by this browser.')
      return
    }
    setLocating(true)
    setLocateError(null)
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const location: Location = {
          name: 'Current location',
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        }
        selectLocation(location)
        setLocating(false)
      },
      () => {
        setLocateError('Could not determine your location.')
        setLocating(false)
      },
    )
  }

  return (
    <div className="weather-app">
      <header className="weather-app__header">
        <h1 className="weather-app__title">Weather Dashboard</h1>
      </header>

      <SearchBar onSearch={citySearch.search} onLocate={handleLocate} locating={locating} />
      {locateError && <p className="weather-app__error">{locateError}</p>}
      <SearchResults
        cities={citySearch.results}
        status={citySearch.status}
        onSelect={handleSelectCity}
      />
      <RecentSearches locations={recent} onSelect={selectLocation} />

      {weatherState.status === 'idle' && (
        <p className="weather-app__hint">
          Search for a city or use your location to see the weather.
        </p>
      )}

      {weatherState.status === 'loading' && (
        <div className="weather-app__loading" role="status">
          <span className="weather-app__spinner" aria-hidden="true" />
          Loading forecast…
        </div>
      )}

      {weatherState.status === 'error' && (
        <div className="weather-app__error-box" role="alert">
          <p>{weatherState.error}</p>
          <button type="button" className="weather-app__retry" onClick={weatherState.reload}>
            Retry
          </button>
        </div>
      )}

      {weatherState.status === 'success' && selectedLocation && weatherState.data && (
        <>
          <CurrentWeather location={selectedLocation} weather={weatherState.data} />
          <Forecast forecast={weatherState.data.forecast} />
        </>
      )}
    </div>
  )
}

export default WeatherApp
