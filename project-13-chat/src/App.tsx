import { useCallback } from 'react'
import { useConversations } from './hooks/useConversations'
import { useBotPipeline } from './hooks/useBotPipeline'
import Sidebar from './components/Sidebar/Sidebar'
import ChatWindow from './components/ChatWindow/ChatWindow'
import './app.css'

function App() {
  const { conversations, activeId, active, select, create, remove, appendMessage, renameFromMessage } =
    useConversations()

  const handleReply = useCallback(
    (conversationId: string, text: string) => {
      appendMessage(conversationId, { role: 'bot', text })
    },
    [appendMessage],
  )

  const { typingConversationId, enqueue } = useBotPipeline(handleReply)

  const handleSend = useCallback(
    (text: string) => {
      if (!active) return
      appendMessage(active.id, { role: 'user', text })
      renameFromMessage(active.id, text)
      enqueue(active.id, text)
    },
    [active, appendMessage, renameFromMessage, enqueue],
  )

  return (
    <div className="app">
      <Sidebar
        conversations={conversations}
        activeId={activeId}
        onSelect={select}
        onCreate={create}
        onDelete={remove}
      />

      <main className="app__main">
        <ChatWindow
          conversation={active}
          showTyping={typingConversationId === active?.id}
          onSend={handleSend}
          onNewChat={create}
        />
      </main>
    </div>
  )
}

export default App
