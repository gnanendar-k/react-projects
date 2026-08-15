import type { ActionFunctionArgs } from 'react-router'
import { redirect } from 'react-router'
import { createDeck } from '../../data/decks'

export interface NewDeckActionData {
  errors: {
    title?: string
  }
}

export async function createDeckAction({
  request,
}: ActionFunctionArgs): Promise<Response | NewDeckActionData> {
  const formData = await request.formData()
  const title = String(formData.get('title') ?? '')
  const description = String(formData.get('description') ?? '')

  const errors: NewDeckActionData['errors'] = {}
  if (title.trim().length === 0) errors.title = 'Give your deck a title.'
  if (title.trim().length > 60) errors.title = 'Keep the title under 60 characters.'

  if (Object.keys(errors).length > 0) return { errors }

  const deck = await createDeck({ title, description })
  return redirect(`/decks/${deck.id}`)
}
