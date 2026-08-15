import { Link, Outlet, ScrollRestoration, useNavigation } from 'react-router'
import './layout.css'

function Layout() {
  const navigation = useNavigation()
  const isNavigating = navigation.state !== 'idle'

  return (
    <div className="layout">
      <ScrollRestoration />

      <header className="layout__header">
        <Link to="/decks" className="layout__brand">
          Flashcards
        </Link>
      </header>

      <div className={`layout__bar${isNavigating ? ' layout__bar--active' : ''}`} aria-hidden="true" />

      <main className="layout__main">
        <Outlet />
      </main>

      <footer className="layout__footer">
        <p>A flashcard app for learning route loaders and actions.</p>
      </footer>
    </div>
  )
}

export default Layout
