import { Form, Link, useActionData, useFetcher, useLoaderData } from 'react-router'
import type { Deck } from '../../types'
import type { AddCardActionData } from './action'
import './deck-detail-page.css'

function DeckDetailPage() {
  const deck = useLoaderData<Deck>()
  const actionData = useActionData<AddCardActionData>()
  const cardFetcher = useFetcher()
  const deletingCardId = cardFetcher.formData?.get('cardId') ?? null

  return (
    <div className="deck-detail-page">
      <Link to="/decks" className="deck-detail-page__back">
        ← Back to decks
      </Link>

      <div className="deck-detail-page__header">
        <div>
          <h1 className="deck-detail-page__title">{deck.title}</h1>
          <p className="deck-detail-page__description">
            {deck.description || 'No description.'} · {deck.cards.length} card
            {deck.cards.length === 1 ? '' : 's'}
          </p>
        </div>
        {deck.cards.length > 0 && (
          <Link to={`/decks/${deck.id}/study`} className="deck-detail-page__study">
            Study deck
          </Link>
        )}
      </div>

      <section className="deck-detail-page__cards">
        <h2 className="deck-detail-page__section-title">Cards</h2>

        {deck.cards.length === 0 ? (
          <p className="deck-detail-page__empty">
            This deck has no cards yet. Add the first one below.
          </p>
        ) : (
          <ul className="deck-detail-page__list">
            {deck.cards.map((card, index) => (
              <li
                key={card.id}
                className={`deck-detail-page__card${
                  deletingCardId === card.id ? ' deck-detail-page__card--deleting' : ''
                }`}
              >
                <span className="deck-detail-page__num">{index + 1}</span>
                <span className="deck-detail-page__front">{card.front}</span>
                <span className="deck-detail-page__arrow">→</span>
                <span className="deck-detail-page__back-text">{card.back}</span>
                <cardFetcher.Form method="post">
                  <input type="hidden" name="cardId" value={card.id} />
                  <button
                    type="submit"
                    className="deck-detail-page__delete"
                    aria-label={`Delete card “${card.front}”`}
                    disabled={cardFetcher.state !== 'idle' && deletingCardId === card.id}
                  >
                    Remove
                  </button>
                </cardFetcher.Form>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="deck-detail-page__add">
        <h2 className="deck-detail-page__section-title">Add a card</h2>

        <Form method="post" className="deck-detail-page__form">
          <label className="deck-detail-page__field">
            <span className="deck-detail-page__label">Front</span>
            <input
              type="text"
              name="front"
              placeholder="Prompt / question"
              aria-invalid={actionData?.errors.front ? true : undefined}
            />
            {actionData?.errors.front && (
              <span className="deck-detail-page__error">{actionData.errors.front}</span>
            )}
          </label>

          <label className="deck-detail-page__field">
            <span className="deck-detail-page__label">Back</span>
            <input
              type="text"
              name="back"
              placeholder="Answer"
              aria-invalid={actionData?.errors.back ? true : undefined}
            />
            {actionData?.errors.back && (
              <span className="deck-detail-page__error">{actionData.errors.back}</span>
            )}
          </label>

          <button type="submit" className="deck-detail-page__submit">
            Add card
          </button>
        </Form>
      </section>
    </div>
  )
}

export default DeckDetailPage
