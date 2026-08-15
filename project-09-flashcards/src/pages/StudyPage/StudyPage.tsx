import { useState } from 'react'
import { Link, useLoaderData } from 'react-router'
import type { Deck, Rating } from '../../types'
import './study-page.css'

function StudyPage() {
  const deck = useLoaderData<Deck>()
  const cards = deck.cards

  const [index, setIndex] = useState(0)
  const [revealed, setRevealed] = useState(false)
  const [ratings, setRatings] = useState<Rating[]>([])

  const isDone = index >= cards.length
  const correctCount = ratings.filter((rating) => rating === 'correct').length
  const percent = cards.length > 0 ? Math.round((correctCount / cards.length) * 100) : 0

  function rate(rating: Rating) {
    setRatings((current) => [...current, rating])
    setRevealed(false)
    setIndex((current) => current + 1)
  }

  function restart() {
    setIndex(0)
    setRevealed(false)
    setRatings([])
  }

  if (cards.length === 0) {
    return (
      <div className="study-page">
        <Link to={`/decks/${deck.id}`} className="study-page__back">
          ← Back to deck
        </Link>
        <h1 className="study-page__title">{deck.title}</h1>
        <p className="study-page__empty">
          This deck has no cards yet. Add some cards before studying.
        </p>
      </div>
    )
  }

  if (isDone) {
    const reviewCount = ratings.length - correctCount
    return (
      <div className="study-page">
        <Link to={`/decks/${deck.id}`} className="study-page__back">
          ← Back to deck
        </Link>

        <div className="study-page__results">
          <h1 className="study-page__title">Session complete</h1>
          <p className="study-page__score" aria-live="polite">
            {correctCount} of {cards.length} correct ({percent}%)
          </p>
          <p className="study-page__result-text">
            {reviewCount === 0
              ? 'Perfect — nothing left to review!'
              : `${reviewCount} card${reviewCount === 1 ? '' : 's'} to review again.`}
          </p>
          <div className="study-page__result-actions">
            <button type="button" className="study-page__restart" onClick={restart}>
              Study again
            </button>
            <Link to={`/decks/${deck.id}`} className="study-page__done">
              Done
            </Link>
          </div>
        </div>
      </div>
    )
  }

  const card = cards[index]

  return (
    <div className="study-page">
      <Link to={`/decks/${deck.id}`} className="study-page__back">
        ← Back to deck
      </Link>

      <div className="study-page__progress">
        <span className="study-page__count">
          Card {index + 1} of {cards.length}
        </span>
        <span
          className="study-page__progress-track"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={cards.length}
          aria-valuenow={index}
        >
          <span
            className="study-page__progress-fill"
            style={{ width: `${(index / cards.length) * 100}%` }}
          />
        </span>
      </div>

      <button
        type="button"
        className={`study-card${revealed ? ' study-card--revealed' : ''}`}
        onClick={() => setRevealed((value) => !value)}
        aria-label={revealed ? 'Hide answer' : 'Show answer'}
      >
        <span className="study-card__inner">
          <span className="study-card__face study-card__face--front">{card.front}</span>
          <span className="study-card__face study-card__face--back">{card.back}</span>
        </span>
      </button>

      <p className="study-page__hint">
        {revealed ? 'How did you do?' : 'Click the card to reveal the answer'}
      </p>

      {revealed && (
        <div className="study-page__actions">
          <button
            type="button"
            className="study-page__rate study-page__rate--review"
            onClick={() => rate('review')}
          >
            Review again
          </button>
          <button
            type="button"
            className="study-page__rate study-page__rate--correct"
            onClick={() => rate('correct')}
          >
            I knew it
          </button>
        </div>
      )}
    </div>
  )
}

export default StudyPage
