import type { Poll } from '../types'

export function pollIsOpen(poll: Poll, now: number): boolean {
  return poll.closesAt === null || new Date(poll.closesAt).getTime() > now
}

/** Returns the same reference when the poll is closed or the option is unknown. */
export function vote(poll: Poll, optionId: string, now: number): Poll {
  if (!pollIsOpen(poll, now)) return poll
  if (poll.votedOptionId === optionId) return poll
  if (!poll.options.some((option) => option.id === optionId)) return poll

  const votes = { ...poll.votes }
  if (poll.votedOptionId) {
    const previous = votes[poll.votedOptionId] ?? 0
    votes[poll.votedOptionId] = Math.max(0, previous - 1)
    if (votes[poll.votedOptionId] === 0) delete votes[poll.votedOptionId]
  }
  votes[optionId] = (votes[optionId] ?? 0) + 1

  return { ...poll, votes, votedOptionId: optionId }
}

export function closePoll(poll: Poll, now: number): Poll {
  return { ...poll, closesAt: new Date(now).toISOString() }
}

export function reopenPoll(poll: Poll): Poll {
  return { ...poll, closesAt: null }
}

export function pollTotalVotes(poll: Poll): number {
  return Object.values(poll.votes).reduce((total, count) => total + count, 0)
}

export function optionCount(poll: Poll, optionId: string): number {
  return poll.votes[optionId] ?? 0
}

export function optionPercent(poll: Poll, optionId: string): number {
  const total = pollTotalVotes(poll)
  if (total === 0) return 0
  return Math.round(((poll.votes[optionId] ?? 0) / total) * 100)
}

export function leaderOptionIds(poll: Poll): string[] {
  const max = Math.max(...Object.values(poll.votes), 0)
  if (max === 0) return []
  return poll.options.filter((option) => optionCount(poll, option.id) === max).map((option) => option.id)
}

export function sortOpenPolls(polls: Poll[], now: number): Poll[] {
  return polls
    .filter((poll) => pollIsOpen(poll, now))
    .sort((a, b) => {
      const aDeadline = a.closesAt ? new Date(a.closesAt).getTime() : Infinity
      const bDeadline = b.closesAt ? new Date(b.closesAt).getTime() : Infinity
      return aDeadline - bDeadline
    })
}

export function sortClosedPolls(polls: Poll[], now: number): Poll[] {
  return polls
    .filter((poll) => !pollIsOpen(poll, now))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

export function formatRemaining(ms: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000))
  const days = Math.floor(totalSeconds / 86400)
  const hours = Math.floor((totalSeconds % 86400) / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60
  if (days > 0) return `${days}d ${hours}h`
  if (hours > 0) return `${hours}h ${minutes}m`
  if (minutes > 0) return `${minutes}m ${seconds}s`
  return `${seconds}s`
}
