import { useEffect, useRef, useState } from 'react'
import MessageList from './MessageList'
import Composer from './Composer'
import type { Conversation } from '../../types'
import './chat-window.css'

interface ChatWindowProps {
  conversation: Conversation | null
  showTyping: boolean
  onSend: (text: string) => void
  onNewChat: () => void
}

const NEAR_BOTTOM_PX = 90

function ChatWindow({ conversation, showTyping, onSend, onNewChat }: ChatWindowProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const nearBottomRef = useRef(true)
  const [showJump, setShowJump] = useState(false)

  useEffect(() => {
    const element = containerRef.current
    if (element && nearBottomRef.current) {
      element.scrollTop = element.scrollHeight
    }
  }, [conversation?.messages.length, conversation?.id])

  const handleScroll = () => {
    const element = containerRef.current
    if (!element) return
    const distanceFromBottom = element.scrollHeight - element.scrollTop - element.clientHeight
    nearBottomRef.current = distanceFromBottom < NEAR_BOTTOM_PX
    setShowJump(!nearBottomRef.current)
  }

  if (!conversation) {
    return (
      <div className="chat-window chat-window--empty">
        <h2 className="chat-window__empty-title">No conversation selected</h2>
        <p className="chat-window__empty-text">Start a new chat to talk to the assistant.</p>
        <button type="button" className="chat-window__empty-button" onClick={onNewChat}>
          + New chat
        </button>
      </div>
    )
  }

  const messageCount = conversation.messages.length

  return (
    <div className="chat-window">
      <header className="chat-window__header">
        <span className="chat-window__title">{conversation.title}</span>
        <span className="chat-window__count">
          {messageCount} message{messageCount === 1 ? '' : 's'}
        </span>
      </header>

      <MessageList
        messages={conversation.messages}
        showTyping={showTyping}
        containerRef={containerRef}
        onScroll={handleScroll}
      />

      {showJump && (
        <button
          type="button"
          className="chat-window__jump"
          onClick={() => {
            const element = containerRef.current
            if (!element) return
            element.scrollTo({ top: element.scrollHeight, behavior: 'smooth' })
            nearBottomRef.current = true
            setShowJump(false)
          }}
        >
          ↓ New messages
        </button>
      )}

      <Composer disabled={false} onSend={onSend} />
    </div>
  )
}

export default ChatWindow
