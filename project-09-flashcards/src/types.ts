export interface Card {
  id: string
  front: string
  back: string
}

export interface Deck {
  id: string
  title: string
  description: string
  cards: Card[]
}

export interface DeckSummary {
  id: string
  title: string
  description: string
  cardCount: number
}

export type Rating = 'correct' | 'review'
