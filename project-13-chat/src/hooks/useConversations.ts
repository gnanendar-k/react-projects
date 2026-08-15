import { useCallback } from 'react'
import { useLocalStorageState } from './useLocalStorageState'
import type { Conversation, NewMessage } from '../types'

function welcomeConversation(): Conversation {
  const now = new Date().toISOString()
  return {
    id: 'welcome',
    title: 'Welcome',
    createdAt: now,
    updatedAt: now,
    messages: [
      {
        id: 'welcome-msg',
        role: 'bot',
        text: 'Hi! I am a simulated chat assistant. I reply to keywords — try “hello”, “what can you do”, “tell me a joke”, or just type anything and press Enter.',
        createdAt: now,
      },
    ],
  }
}

export function useConversations() {
  const [conversations, setConversations] = useLocalStorageState<Conversation[]>(
    'chat-conversations',
    [welcomeConversation()],
  )
  const [activeId, setActiveId] = useLocalStorageState<string | null>(
    'chat-active-id',
    'welcome',
  )

  const active = conversations.find((conversation) => conversation.id === activeId) ?? null

  const select = useCallback(
    (conversationId: string) => {
      setActiveId(conversationId)
    },
    [setActiveId],
  )

  const create = useCallback(() => {
    const now = new Date().toISOString()
    const conversation: Conversation = {
      id: crypto.randomUUID(),
      title: 'New chat',
      createdAt: now,
      updatedAt: now,
      messages: [],
    }
    setConversations((current) => [...current, conversation])
    setActiveId(conversation.id)
    return conversation
  }, [setConversations, setActiveId])

  const remove = useCallback(
    (conversationId: string) => {
      setConversations((current) =>
        current.filter((conversation) => conversation.id !== conversationId),
      )
      setActiveId((current) => (current === conversationId ? null : current))
    },
    [setConversations, setActiveId],
  )

  const appendMessage = useCallback(
    (conversationId: string, message: NewMessage) => {
      const now = new Date().toISOString()
      setConversations((current) =>
        current.map((conversation) =>
          conversation.id === conversationId
            ? {
                ...conversation,
                updatedAt: now,
                messages: [
                  ...conversation.messages,
                  { ...message, id: crypto.randomUUID(), createdAt: now },
                ],
              }
            : conversation,
        ),
      )
    },
    [setConversations],
  )

  const renameFromMessage = useCallback(
    (conversationId: string, text: string) => {
      const title = text.trim().slice(0, 40) || 'New chat'
      setConversations((current) =>
        current.map((conversation) =>
          conversation.id === conversationId && conversation.messages.length === 1
            ? { ...conversation, title }
            : conversation,
        ),
      )
    },
    [setConversations],
  )

  return { conversations, activeId, active, select, create, remove, appendMessage, renameFromMessage }
}
