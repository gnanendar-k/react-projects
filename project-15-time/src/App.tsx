import { useTimeTracker } from './hooks/useTimeTracker'
import { todaySeconds, weekTotals } from './utils/time'
import AddTask from './components/AddTask/AddTask'
import TaskList from './components/TaskList/TaskList'
import SummaryBar from './components/SummaryBar/SummaryBar'
import './app.css'

function App() {
  const { tasks, entries, now, runningTask, toggle, addTask, renameTask, removeTask } =
    useTimeTracker()

  const running = runningTask ? { startedAt: runningTask.runningSince as string } : null
  const today = todaySeconds(entries, now, running)
  const days = weekTotals(entries, now, running)
  const week = days.reduce((total, day) => total + day.seconds, 0)

  return (
    <div className="app">
      <header className="app__header">
        <span className="app__brand">Time Tracker</span>
        <AddTask onAdd={addTask} />
      </header>

      <main className="app__main">
        <aside className="app__aside">
          <SummaryBar todaySeconds={today} weekSeconds={week} days={days} />
        </aside>

        <section className="app__list">
          <h2 className="app__list-title">Tasks</h2>
          <TaskList
            tasks={tasks}
            entries={entries}
            now={now}
            onToggle={toggle}
            onRename={renameTask}
            onRemove={removeTask}
          />
        </section>
      </main>
    </div>
  )
}

export default App
