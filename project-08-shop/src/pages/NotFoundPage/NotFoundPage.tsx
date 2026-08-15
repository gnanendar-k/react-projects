import { Link } from 'react-router'
import './not-found-page.css'

function NotFoundPage() {
  return (
    <div className="not-found-page">
      <p className="not-found-page__code" aria-hidden="true">
        404
      </p>
      <h1 className="not-found-page__title">Page not found</h1>
      <p className="not-found-page__text">
        The page you’re looking for doesn’t exist or has moved.
      </p>
      <Link to="/" className="not-found-page__home">
        Go home
      </Link>
    </div>
  )
}

export default NotFoundPage
