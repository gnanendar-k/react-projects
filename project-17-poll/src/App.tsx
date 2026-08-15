import { useCallback, useState } from 'react'
import { usePolls } from './hooks/usePolls'
import { sortClosedPolls, sortOpenPolls } from './utils/poll'
import PollCard from './components/PollCard/PollCard'
import CreatePollForm from './components/CreatePollForm/CreatePollForm'
import './app.css'

function App() {
  const { polls, now, addPoll, castVote, closePoll, reopenPoll, removePoll } = usePolls()
  const [formOpen, setFormOpen] = useState(false)

  const openPolls = sortOpenPolls(polls, now)
  const closedPolls = sortClosedPolls(polls, now)

  const handleCreate = useCallback(
    (question: string, optionTexts: string[], closesAt: string | null) => {
      addPoll(question, optionTexts, closesAt)
      setFormOpen(false)
    },
    [addPoll],
  )

  return (
    <div className="app">
      <header className="app__header">
        <span className="app__brand">Poll App</span>
        <span className="app__count">
          {openPolls.length} open · {closedPolls.length} closed
        </span>
        <button type="button" className="app__new" onClick={() => setFormOpen(true)}>
          + New poll
        </button>
      </header>

      <main className="app__main">
        <section className="app__section">
          <h2 className="app__section-title">Open polls</h2>
          {openPolls.length === 0 ? (
            <p className="app__empty">No open polls right now.</p>
          ) : (
            <div className="app__grid">
              {openPolls.map((poll) => (
                <PollCard
                  key={poll.id}
                  poll={poll}
                  now={now}
                  onVote={castVote}
                  onClose={closePoll}
                  onReopen={reopenPoll}
                  onDelete={removePoll}
                />
              ))}
            </div>
          )}
        </section>

        {closedPolls.length > 0 && (
          <section className="app__section">
            <h2 className="app__section-title">Closed</h2>
            <div className="app__grid">
              {closedPolls.map((poll) => (
                <PollCard
                  key={poll.id}
                  poll={poll}
                  now={now}
                  onVote={castVote}
                  onClose={closePoll}
                  onReopen={reopenPoll}
                  onDelete={removePoll}
                />
              ))}
            </div>
          </section>
        )}
      </main>

      {formOpen && (
        <CreatePollForm onCancel={() => setFormOpen(false)} onCreate={handleCreate} />
      )}
    </div>
  )
}

export default App
