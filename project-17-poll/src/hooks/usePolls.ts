import { useCallback, useEffect, useState } from 'react'
import { useLocalStorageState } from './useLocalStorageState'
import { SEED_POLLS } from '../data/seed'
import { closePoll, reopenPoll, vote } from '../utils/poll'
import type { Poll } from '../types'

export function usePolls() {
  const [polls, setPolls] = useLocalStorageState<Poll[]>('polls', SEED_POLLS)
  const [now, setNow] = useState(() => Date.now())

  const hasDeadline = polls.some(
    (poll) => poll.closesAt !== null && new Date(poll.closesAt).getTime() > now,
  )

  useEffect(() => {
    if (!hasDeadline) return
    const id = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(id)
  }, [hasDeadline])

  const addPoll = useCallback(
    (question: string, optionTexts: string[], closesAt: string | null) => {
      const trimmedOptions = optionTexts.map((text) => text.trim()).filter((text) => text !== '')
      if (question.trim() === '' || trimmedOptions.length < 2) return
      const poll: Poll = {
        id: crypto.randomUUID(),
        question: question.trim(),
        options: trimmedOptions.map((text) => ({ id: crypto.randomUUID(), text })),
        votes: {},
        createdAt: new Date().toISOString(),
        closesAt,
        votedOptionId: null,
      }
      setPolls((current) => [...current, poll])
    },
    [setPolls],
  )

  const castVote = useCallback(
    (pollId: string, optionId: string) => {
      setPolls((current) =>
        current.map((poll) => (poll.id === pollId ? vote(poll, optionId, now) : poll)),
      )
    },
    [now, setPolls],
  )

  const closePollById = useCallback(
    (pollId: string) => {
      const timestamp = Date.now()
      setPolls((current) =>
        current.map((poll) => (poll.id === pollId ? closePoll(poll, timestamp) : poll)),
      )
    },
    [setPolls],
  )

  const reopenPollById = useCallback(
    (pollId: string) => {
      setPolls((current) =>
        current.map((poll) => (poll.id === pollId ? reopenPoll(poll) : poll)),
      )
    },
    [setPolls],
  )

  const removePoll = useCallback(
    (pollId: string) => {
      setPolls((current) => current.filter((poll) => poll.id !== pollId))
    },
    [setPolls],
  )

  return {
    polls,
    now,
    addPoll,
    castVote,
    closePoll: closePollById,
    reopenPoll: reopenPollById,
    removePoll,
  }
}
