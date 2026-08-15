import { useCallback, useEffect, useRef, useState } from 'react'
import { botReply } from '../utils/bot'

/**
 * Turns a stream of user messages into an ordered stream of bot replies.
 * Replies are queued FIFO so rapid sends still get answered in order, and a
 * "typing" indicator is exposed while any reply is pending.
 */
export function useBotPipeline(
  onReply: (conversationId: string, text: string) => void,
) {
  const queueRef = useRef<{ conversationId: string; userText: string }[]>([])
  const busyRef = useRef(false)
  const timerRef = useRef<number | null>(null)
  const onReplyRef = useRef(onReply)
  onReplyRef.current = onReply

  const [typingConversationId, setTypingConversationId] = useState<string | null>(null)

  const processNext = useCallback(() => {
    if (queueRef.current.length === 0) {
      busyRef.current = false
      setTypingConversationId(null)
      return
    }

    busyRef.current = true
    const next = queueRef.current.shift()!
    setTypingConversationId(next.conversationId)

    const delay = 700 + Math.random() * 1200
    timerRef.current = window.setTimeout(() => {
      onReplyRef.current(next.conversationId, botReply(next.userText))
      processNext()
    }, delay)
  }, [])

  const enqueue = useCallback(
    (conversationId: string, userText: string) => {
      queueRef.current.push({ conversationId, userText })
      if (!busyRef.current) processNext()
    },
    [processNext],
  )

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    }
  }, [])

  return { typingConversationId, enqueue }
}
