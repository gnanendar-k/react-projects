import type { ActionFunctionArgs } from 'react-router'
import { addCard } from '../../data/decks'

export interface AddCardActionData {
  errors: {
    front?: string
    back?: string
  }
}

export async function addCardAction({ request, params }: ActionFunctionArgs): Promise<AddCardActionData | null> {
  const formData = await request.formData()
  const front = String(formData.get('front') ?? '')
  const back = String(formData.get('back') ?? '')

  const errors: AddCardActionData['errors'] = {}
  if (front.trim().length === 0) errors.front = 'Enter the front (the prompt).'
  if (back.trim().length === 0) errors.back = 'Enter the back (the answer).'

  if (Object.keys(errors).length > 0) return { errors }

  await addCard(params.deckId ?? '', { front, back })
  return null
}
