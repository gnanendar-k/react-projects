import type { ChatMessage } from '../../types'
import { dayLabel, formatTime, isSameDay } from '../../utils/time'

interface MessageBubbleProps {
  message: ChatMessage
}

function MessageBubble({ message }: MessageBubbleProps) {
  const isUser = message.role === 'user'

  return (
    <div className={`message message--${message.role}`}>
      {!isUser && <span className="message__avatar" aria-hidden="true" />}
      <div className="message__bubble">
        <p className="message__text">{message.text}</p>
        <span className="message__time">{formatTime(message.createdAt)}</span>
      </div>
    </div>
  )
}

interface MessageListProps {
  messages: ChatMessage[]
  showTyping: boolean
  containerRef: React.RefObject<HTMLDivElement | null>
  onScroll: () => void
}

function MessageList({ messages, showTyping, containerRef, onScroll }: MessageListProps) {
  const rows: React.ReactNode[] = []

  messages.forEach((message, index) => {
    const previous = messages[index - 1]
    if (!previous || !isSameDay(previous.createdAt, message.createdAt)) {
      rows.push(
        <div key={`divider-${message.id}`} className="message__divider">
          {dayLabel(message.createdAt)}
        </div>,
      )
    }
    rows.push(<MessageBubble key={message.id} message={message} />)
  })

  return (
    <div className="chat-window__messages" ref={containerRef} onScroll={onScroll}>
      {rows}
      {showTyping && (
        <div className="message message--bot">
          <span className="message__avatar" aria-hidden="true" />
          <div className="message__bubble message__bubble--typing" aria-label="Bot is typing">
            <span className="typing-dot" />
            <span className="typing-dot" />
            <span className="typing-dot" />
          </div>
        </div>
      )}
    </div>
  )
}

export default MessageList
