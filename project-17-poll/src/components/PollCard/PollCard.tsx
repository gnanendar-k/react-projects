import {
  formatRemaining,
  leaderOptionIds,
  optionCount,
  optionPercent,
  pollIsOpen,
  pollTotalVotes,
} from '../../utils/poll'
import type { Poll } from '../../types'
import './poll-card.css'

interface PollCardProps {
  poll: Poll
  now: number
  onVote: (pollId: string, optionId: string) => void
  onClose: (pollId: string) => void
  onReopen: (pollId: string) => void
  onDelete: (pollId: string) => void
}

function PollCard({ poll, now, onVote, onClose, onReopen, onDelete }: PollCardProps) {
  const open = pollIsOpen(poll, now)
  const total = pollTotalVotes(poll)
  const leaders = leaderOptionIds(poll)
  const remaining = poll.closesAt === null ? null : new Date(poll.closesAt).getTime() - now

  const statusText = open
    ? remaining === null
      ? 'Open'
      : `Closes in ${formatRemaining(remaining)}`
    : 'Closed'

  return (
    <article className={`poll-card${open ? ' poll-card--open' : ''}`}>
      <header className="poll-card__header">
        <h3 className="poll-card__question">{poll.question}</h3>
        <span className={`poll-card__status${open ? ' poll-card__status--open' : ''}`}>
          {statusText}
        </span>
      </header>

      <div className="poll-card__options">
        {poll.options.map((option) => {
          const count = optionCount(poll, option.id)
          const percent = optionPercent(poll, option.id)
          const isVoted = poll.votedOptionId === option.id
          const isLeader = leaders.includes(option.id)
          const rowClass = [
            'poll-row',
            open ? 'poll-row--open' : '',
            isVoted ? 'poll-row--voted' : '',
            isLeader ? 'poll-row--leader' : '',
          ]
            .filter(Boolean)
            .join(' ')

          const content = (
            <>
              <span
                className="poll-row__bar"
                style={{ width: `${percent}%` }}
                aria-hidden="true"
              />
              <span className="poll-row__text">{option.text}</span>
              {isVoted && <span className="poll-row__you">You</span>}
              <span className="poll-row__meta">
                {count} {count === 1 ? 'vote' : 'votes'} · {percent}%
              </span>
            </>
          )

          return open ? (
            <button
              key={option.id}
              type="button"
              className={rowClass}
              onClick={() => onVote(poll.id, option.id)}
              aria-label={`Vote for ${option.text}`}
            >
              {content}
            </button>
          ) : (
            <div key={option.id} className={rowClass}>
              {content}
            </div>
          )
        })}
      </div>

      <footer className="poll-card__footer">
        <span className="poll-card__total">
          {total} {total === 1 ? 'vote' : 'votes'}
        </span>
        <div className="poll-card__actions">
          {open ? (
            <button type="button" className="poll-card__close" onClick={() => onClose(poll.id)}>
              Close poll
            </button>
          ) : (
            <button type="button" className="poll-card__reopen" onClick={() => onReopen(poll.id)}>
              Reopen
            </button>
          )}
          <button
            type="button"
            className="poll-card__delete"
            aria-label="Delete poll"
            onClick={() => onDelete(poll.id)}
          >
            ✕
          </button>
        </div>
      </footer>
    </article>
  )
}

export default PollCard
