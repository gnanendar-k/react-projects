import { useEffect, useState } from 'react'
import { useGitHubProfile } from './hooks/useGitHubProfile'
import { useLocalStorageState } from './hooks/useLocalStorageState'
import SearchBar from './components/SearchBar/SearchBar'
import ProfileCard from './components/ProfileCard/ProfileCard'
import LanguageBreakdown from './components/LanguageBreakdown/LanguageBreakdown'
import RepoList from './components/RepoList/RepoList'
import './app.css'

function ProfileSkeleton() {
  return (
    <div className="profile-skeleton" aria-hidden="true">
      <div className="profile-skeleton__card">
        <div className="skeleton skeleton--avatar" />
        <div className="profile-skeleton__lines">
          <div className="skeleton skeleton--title" />
          <div className="skeleton skeleton--subtitle" />
          <div className="skeleton skeleton--text" />
        </div>
      </div>
      <div className="profile-skeleton__grid">
        <div className="skeleton skeleton--panel" />
        <div className="skeleton skeleton--panel" />
      </div>
    </div>
  )
}

function App() {
  const [lastQuery, setLastQuery] = useLocalStorageState('github-last-query', '')
  const [input, setInput] = useState(lastQuery)
  const [query, setQuery] = useState(lastQuery)
  const [retryKey, setRetryKey] = useState(0)
  const { status, profile, error } = useGitHubProfile(query, retryKey)

  useEffect(() => {
    const trimmed = input.trim()
    if (trimmed === '') {
      setQuery('')
      return
    }
    const id = window.setTimeout(() => setQuery(trimmed), 450)
    return () => window.clearTimeout(id)
  }, [input])

  useEffect(() => {
    if (query !== '') setLastQuery(query)
  }, [query, setLastQuery])

  const handleSubmit = () => setQuery(input.trim())

  return (
    <div className="app">
      <header className="app__header">
        <span className="app__brand">GitHub Profile</span>
        <SearchBar value={input} onChange={setInput} onSubmit={handleSubmit} />
        <a
          className="app__docs"
          href="https://docs.github.com/rest"
          target="_blank"
          rel="noreferrer"
        >
          API docs
        </a>
      </header>

      <main className="app__main">
        {status === 'idle' && (
          <div className="app__empty">
            <h2 className="app__empty-title">Explore any GitHub user</h2>
            <p className="app__empty-text">
              Type a username above — search is automatic after a short pause, or press
              Enter. Profiles are fetched from the GitHub REST API and cached for the session.
            </p>
          </div>
        )}

        {status === 'loading' && <ProfileSkeleton />}

        {status === 'error' && error && (
          <div className="app__error" role="alert">
            <h2 className="app__error-title">Something went wrong</h2>
            <p className="app__error-text">{error.message}</p>
            {error.type !== 'not-found' && (
              <button
                type="button"
                className="app__error-retry"
                onClick={() => setRetryKey((current) => current + 1)}
              >
                Try again
              </button>
            )}
          </div>
        )}

        {status === 'success' && profile && (
          <div className="app__profile">
            <ProfileCard user={profile.user} />
            <div className="app__grid">
              <section className="app__panel">
                <h3 className="app__panel-title">Languages</h3>
                <LanguageBreakdown repos={profile.repos} />
              </section>
              <section className="app__panel">
                <h3 className="app__panel-title">
                  Repositories <span className="app__panel-count">{profile.repos.length}</span>
                </h3>
                <RepoList repos={profile.repos} />
              </section>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}

export default App
