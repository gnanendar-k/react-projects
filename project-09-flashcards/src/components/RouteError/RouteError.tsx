import { isRouteErrorResponse, Link, useRouteError } from 'react-router'
import './route-error.css'

function RouteError() {
  const error = useRouteError()
  const message = isRouteErrorResponse(error)
    ? `${error.status} ${error.statusText}`
    : error instanceof Error
      ? error.message
      : 'Something went wrong.'

  return (
    <div className="route-error" role="alert">
      <h1 className="route-error__title">Something went wrong</h1>
      <p className="route-error__message">{message}</p>
      <Link to="/decks" className="route-error__home">
        Back to decks
      </Link>
    </div>
  )
}

export default RouteError
