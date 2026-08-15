export interface PollOption {
  id: string
  text: string
}

export interface Poll {
  id: string
  question: string
  options: PollOption[]
  votes: Record<string, number>
  createdAt: string
  closesAt: string | null
  votedOptionId: string | null
}
