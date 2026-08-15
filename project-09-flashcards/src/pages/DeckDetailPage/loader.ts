import type { LoaderFunctionArgs } from 'react-router'
import { getDeck } from '../../data/decks'

export function deckLoader({ params }: LoaderFunctionArgs) {
  return getDeck(params.deckId ?? '')
}
