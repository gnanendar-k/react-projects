import { Link, useFetcher, useLoaderData } from 'react-router'
import type { DeckSummary } from '../../types'
import './deck-list-page.css'

function DeckListPage() {
  const decks = useLoaderData<DeckSummary[]>()
  const deleteFetcher = useFetcher()
  const deletingId = deleteFetcher.formData?.get('deckId') ?? null

  return (
    <div className="deck-list-page">
      <div className="deck-list-page__header">
        <h1 className="deck-list-page__title">Your decks</h1>
        <Link to="/decks/new" className="deck-list-page__new">
          New deck
        </Link>
      </div>

      {decks.length === 0 ? (
        <p className="deck-list-page__empty">
          No decks yet. Create your first deck to start studying.
        </p>
      ) : (
        <ul className="deck-list-page__list">
          {decks.map((deck) => (
            <li
              key={deck.id}
              className={`deck-list-page__item${
                deletingId === deck.id ? ' deck-list-page__item--deleting' : ''
              }`}
            >
              <Link to={`/decks/${deck.id}`} className="deck-list-page__link">
                <span className="deck-list-page__name">{deck.title}</span>
                <span className="deck-list-page__meta">
                  {deck.cardCount} card{deck.cardCount === 1 ? '' : 's'}
                  {deck.description ? ` · ${deck.description}` : ''}
                </span>
              </Link>

              <deleteFetcher.Form method="post">
                <input type="hidden" name="deckId" value={deck.id} />
                <button
                  type="submit"
                  className="deck-list-page__delete"
                  aria-label={`Delete ${deck.title}`}
                  disabled={deleteFetcher.state !== 'idle' && deletingId === deck.id}
                >
                  Delete
                </button>
              </deleteFetcher.Form>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default DeckListPage
