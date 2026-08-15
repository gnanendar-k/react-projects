export type Role = 'user' | 'bot'

export interface ChatMessage {
  id: string
  role: Role
  text: string
  createdAt: string
}

export interface Conversation {
  id: string
  title: string
  createdAt: string
  updatedAt: string
  messages: ChatMessage[]
}

export interface NewMessage {
  role: Role
  text: string
}
