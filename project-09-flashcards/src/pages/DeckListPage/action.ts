import type { ActionFunctionArgs } from 'react-router'
import { deleteDeck } from '../../data/decks'

export async function deleteDeckAction({ request }: ActionFunctionArgs) {
  const formData = await request.formData()
  const id = String(formData.get('deckId') ?? '')
  await deleteDeck(id)
  return null
}
