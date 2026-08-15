import type { Card, Deck, DeckSummary } from '../types'

const STORAGE_KEY = 'flashcards-decks'
const LATENCY_MS = 250

function seed(): Deck[] {
  return [
    {
      id: 'deck-espanol',
      title: 'Spanish basics',
      description: 'Numbers, greetings and everyday phrases.',
      cards: [
        { id: 'es-1', front: 'Hello', back: 'Hola' },
        { id: 'es-2', front: 'Good morning', back: 'Buenos días' },
        { id: 'es-3', front: 'Please', back: 'Por favor' },
        { id: 'es-4', front: 'Thank you', back: 'Gracias' },
        { id: 'es-5', front: 'One', back: 'Uno' },
        { id: 'es-6', front: 'Five', back: 'Cinco' },
        { id: 'es-7', front: 'Goodbye', back: 'Adiós' },
        { id: 'es-8', front: 'Where is…?', back: '¿Dónde está…?' },
        { id: 'es-9', front: 'I would like', back: 'Quisiera' },
        { id: 'es-10', front: 'How are you?', back: '¿Cómo estás?' },
      ],
    },
    {
      id: 'deck-web',
      title: 'Web dev concepts',
      description: 'The vocabulary every front-end dev should know.',
      cards: [
        { id: 'web-1', front: 'A language for page structure', back: 'HTML' },
        { id: 'web-2', front: 'A language for page styling', back: 'CSS' },
        { id: 'web-3', front: 'A language for page behavior', back: 'JavaScript' },
        { id: 'web-4', front: 'Box that holds the whole document', back: 'DOM' },
        { id: 'web-5', front: 'Shows part of the DOM based on state', back: 'React component' },
        { id: 'web-6', front: 'A pure function of state → UI', back: 'View' },
        { id: 'web-7', front: 'Where derived data is recomputed', back: 'Memoization' },
        { id: 'web-8', front: 'HTTP verb for reading data', back: 'GET' },
      ],
    },
    {
      id: 'deck-capitals',
      title: 'Countries & capitals',
      description: 'Match the country to its capital.',
      cards: [
        { id: 'cap-1', front: 'France', back: 'Paris' },
        { id: 'cap-2', front: 'Japan', back: 'Tokyo' },
        { id: 'cap-3', front: 'Australia', back: 'Canberra' },
        { id: 'cap-4', front: 'Brazil', back: 'Brasília' },
        { id: 'cap-5', front: 'Canada', back: 'Ottawa' },
        { id: 'cap-6', front: 'Egypt', back: 'Cairo' },
      ],
    },
  ]
}

// Module-level, localStorage-backed store. In a real app this would be a
// server API; here it simulates one with latency and persistence.
let decks: Deck[] = load()

function load(): Deck[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw !== null) return JSON.parse(raw) as Deck[]
  } catch {
    // Corrupted or unreadable storage: fall through to the seed data.
  }
  return seed()
}

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(decks))
  } catch {
    // Storage unavailable (private mode / quota): fail silently.
  }
}

function delay(ms = LATENCY_MS) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export async function listDecks(): Promise<DeckSummary[]> {
  await delay()
  return decks.map((deck) => ({
    id: deck.id,
    title: deck.title,
    description: deck.description,
    cardCount: deck.cards.length,
  }))
}

export async function getDeck(id: string): Promise<Deck> {
  await delay()
  const deck = decks.find((candidate) => candidate.id === id)
  if (!deck) {
    throw new Response('Deck not found', { status: 404, statusText: 'Deck not found' })
  }
  return structuredClone(deck)
}

export async function createDeck(input: { title: string; description: string }): Promise<Deck> {
  await delay()
  const deck: Deck = {
    id: crypto.randomUUID(),
    title: input.title.trim(),
    description: input.description.trim(),
    cards: [],
  }
  decks = [deck, ...decks]
  persist()
  return deck
}

export async function deleteDeck(id: string): Promise<void> {
  await delay()
  decks = decks.filter((deck) => deck.id !== id)
  persist()
}

export async function addCard(
  deckId: string,
  input: { front: string; back: string },
): Promise<Card> {
  await delay()
  const deck = decks.find((candidate) => candidate.id === deckId)
  if (!deck) {
    throw new Response('Deck not found', { status: 404, statusText: 'Deck not found' })
  }
  const card: Card = { id: crypto.randomUUID(), front: input.front.trim(), back: input.back.trim() }
  deck.cards.push(card)
  persist()
  return card
}

export async function deleteCard(deckId: string, cardId: string): Promise<void> {
  await delay()
  const deck = decks.find((candidate) => candidate.id === deckId)
  if (!deck) {
    throw new Response('Deck not found', { status: 404, statusText: 'Deck not found' })
  }
  deck.cards = deck.cards.filter((card) => card.id !== cardId)
  persist()
}
