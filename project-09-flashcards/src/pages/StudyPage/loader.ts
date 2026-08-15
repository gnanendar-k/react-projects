import type { LoaderFunctionArgs } from 'react-router'
import { getDeck } from '../../data/decks'

export function studyLoader({ params }: LoaderFunctionArgs) {
  return getDeck(params.deckId ?? '')
}
