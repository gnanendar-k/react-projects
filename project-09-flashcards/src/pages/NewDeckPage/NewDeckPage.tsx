import { Form, Link, useActionData } from 'react-router'
import type { NewDeckActionData } from './action'
import './new-deck-page.css'

function NewDeckPage() {
  const actionData = useActionData<NewDeckActionData>()

  return (
    <div className="new-deck-page">
      <Link to="/decks" className="new-deck-page__back">
        ← Back to decks
      </Link>

      <h1 className="new-deck-page__title">New deck</h1>

      <Form method="post" className="new-deck-page__form">
        <label className="new-deck-page__field">
          <span className="new-deck-page__label">Title</span>
          <input
            type="text"
            name="title"
            placeholder="e.g. French food vocab"
            aria-invalid={actionData?.errors.title ? true : undefined}
            autoFocus
          />
          {actionData?.errors.title && (
            <span className="new-deck-page__error">{actionData.errors.title}</span>
          )}
        </label>

        <label className="new-deck-page__field">
          <span className="new-deck-page__label">Description (optional)</span>
          <input
            type="text"
            name="description"
            placeholder="What will you study?"
            maxLength={140}
          />
        </label>

        <button type="submit" className="new-deck-page__submit">
          Create deck
        </button>
      </Form>
    </div>
  )
}

export default NewDeckPage
