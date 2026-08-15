import type { Poll } from '../types'

function seedPoll(
  question: string,
  options: string[],
  votes: number[],
  createdDaysAgo: number,
  closesInMinutes: number | null,
  votedIndex: number | null,
): Poll {
  const createdAt = new Date(Date.now() - createdDaysAgo * 86_400_000).toISOString()
  const optionRecords = options.map((text) => ({ id: crypto.randomUUID(), text }))
  const votesRecord: Record<string, number> = {}
  optionRecords.forEach((option, index) => {
    if (votes[index] > 0) votesRecord[option.id] = votes[index]
  })
  return {
    id: crypto.randomUUID(),
    question,
    options: optionRecords,
    votes: votesRecord,
    createdAt,
    closesAt: closesInMinutes === null ? null : new Date(Date.now() + closesInMinutes * 60_000).toISOString(),
    votedOptionId: votedIndex === null ? null : optionRecords[votedIndex].id,
  }
}

export const SEED_POLLS: Poll[] = [
  seedPoll(
    'Where should we order lunch?',
    ['Tacos', 'Pizza', 'Sushi', 'Burgers'],
    [3, 5, 1, 2],
    0,
    50,
    null,
  ),
  seedPoll(
    'Best day for the Friday demo?',
    ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
    [0, 0, 0, 0, 0],
    0,
    5 * 60,
    null,
  ),
  seedPoll(
    'Weekly standup time?',
    ['9:00', '9:30', '10:00', '10:30'],
    [4, 6, 2, 1],
    2,
    null,
    1,
  ),
  seedPoll(
    'Is the office temperature OK?',
    ['Too cold', 'Just right', 'Too warm'],
    [7, 5, 3],
    1,
    -20,
    null,
  ),
]
