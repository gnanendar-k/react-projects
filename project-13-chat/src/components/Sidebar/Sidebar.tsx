import { formatTime, dayLabel } from '../../utils/time'
import type { Conversation } from '../../types'
import './sidebar.css'

interface SidebarProps {
  conversations: Conversation[]
  activeId: string | null
  onSelect: (id: string) => void
  onCreate: () => void
  onDelete: (id: string) => void
}

function Sidebar({ conversations, activeId, onSelect, onCreate, onDelete }: SidebarProps) {
  const sorted = [...conversations].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))

  return (
    <aside className="sidebar">
      <button type="button" className="sidebar__new" onClick={onCreate}>
        + New chat
      </button>

      <nav className="sidebar__list" aria-label="Conversations">
        {sorted.map((conversation) => {
          const lastMessage = conversation.messages[conversation.messages.length - 1]
          const updated = new Date(conversation.updatedAt)
          const isToday = dayLabel(conversation.updatedAt) === 'Today'
          return (
            <div
              key={conversation.id}
              className={`sidebar__item${conversation.id === activeId ? ' sidebar__item--active' : ''}`}
            >
              <button
                type="button"
                className="sidebar__select"
                onClick={() => onSelect(conversation.id)}
              >
                <span className="sidebar__title">{conversation.title}</span>
                <span className="sidebar__preview">
                  {lastMessage
                    ? `${lastMessage.role === 'user' ? 'You: ' : ''}${lastMessage.text}`
                    : 'No messages yet'}
                </span>
              </button>
              <div className="sidebar__meta">
                <span className="sidebar__time">
                  {isToday ? formatTime(updated.toISOString()) : dayLabel(conversation.updatedAt)}
                </span>
                <button
                  type="button"
                  className="sidebar__delete"
                  aria-label={`Delete ${conversation.title}`}
                  onClick={(event) => {
                    event.stopPropagation()
                    onDelete(conversation.id)
                  }}
                >
                  ✕
                </button>
              </div>
            </div>
          )
        })}
      </nav>
    </aside>
  )
}

export default Sidebar
