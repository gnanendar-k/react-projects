import { useCallback, useMemo, useState } from 'react'
import { buildSeedState } from './data/seed'
import { useLocalStorageState } from './hooks/useLocalStorageState'
import {
  completionRate,
  currentStreak,
  dailyCounts,
  heatmapDates,
  heatmapGrid,
  isCompleted,
  longestStreak,
  summaryStats,
  toggleCompletion,
  totalCompletions,
} from './utils/habits'
import { addDaysKey, todayKey } from './utils/dates'
import type { BoardState, Habit } from './types'
import Heatmap from './components/Heatmap/Heatmap'
import HabitCard from './components/HabitCard/HabitCard'
import HabitForm from './components/HabitForm/HabitForm'
import StatsBar from './components/StatsBar/StatsBar'
import './App.css'

interface FormState {
  open: boolean
  habit: Habit | null
}

const HEATMAP_WEEKS = 15

function App() {
  const [board, setBoard] = useLocalStorageState<BoardState>('habit-tracker', buildSeedState)
  const [form, setForm] = useState<FormState>({ open: false, habit: null })

  const today = useMemo(todayKey, [])
  const stats = useMemo(
    () => summaryStats(board.history, board.habits.map((habit) => habit.id), today),
    [board.history, board.habits, today],
  )

  const grid = useMemo(() => heatmapGrid(today, HEATMAP_WEEKS), [today])
  const counts = useMemo(() => {
    const dates = heatmapDates(today, HEATMAP_WEEKS)
    return dailyCounts(board.history, dates[0], today)
  }, [board.history, today])

  const weeks = useMemo(
    () =>
      board.habits.map((habit) => ({
        habit,
        week: Array.from({ length: 7 }, (_, index) => {
          const date = addDaysKey(today, -(6 - index))
          return { date, done: isCompleted(board.history, habit.id, date) }
        }),
      })),
    [board.habits, board.history, today],
  )

  const handleToggle = useCallback(
    (habitId: string) => {
      setBoard((prev) => ({ ...prev, history: toggleCompletion(prev.history, habitId, today) }))
    },
    [setBoard, today],
  )

  const handleSave = useCallback(
    (draft: Habit) => {
      setBoard((prev) => {
        if (draft.id === 'new') {
          const habit: Habit = { ...draft, id: crypto.randomUUID() }
          return { habits: [...prev.habits, habit], history: prev.history }
        }
        return {
          habits: prev.habits.map((habit) => (habit.id === draft.id ? draft : habit)),
          history: prev.history,
        }
      })
      setForm((prev) => ({ ...prev, open: false }))
    },
    [setBoard],
  )

  const handleDelete = useCallback(
    (id: string) => {
      setBoard((prev) => {
        const history = { ...prev.history }
        delete history[id]
        return { habits: prev.habits.filter((habit) => habit.id !== id), history }
      })
      setForm((prev) => ({ ...prev, open: false }))
    },
    [setBoard],
  )

  return (
    <div className="app">
      <header className="app__header">
        <span className="app__logo">⬢</span>
        <div className="app__heading">
          <div className="app__title-row">
            <h1 className="app__title">Habit Tracker</h1>
            <button
              type="button"
              className="app__add"
              onClick={() => setForm({ open: true, habit: null })}
            >
              + New habit
            </button>
          </div>
          <StatsBar stats={stats} />
        </div>
      </header>

      <main className="app__main">
        <section className="app__section">
          <Heatmap grid={grid} counts={counts} today={today} />
        </section>

        <section className="app__section">
          <div className="habit-grid">
            {weeks.map(({ habit, week }) => (
              <HabitCard
                key={habit.id}
                habit={habit}
                week={week}
                completedToday={isCompleted(board.history, habit.id, today)}
                currentStreak={currentStreak(board.history, habit.id, today)}
                longest={longestStreak(board.history, habit.id)}
                total={totalCompletions(board.history, habit.id)}
                rate={completionRate(board.history, habit.id, 30, today)}
                onToggle={() => handleToggle(habit.id)}
                onEdit={() => setForm({ open: true, habit })}
              />
            ))}
          </div>
        </section>
      </main>

      {form.open && (
        <HabitForm
          habit={form.habit}
          onSave={handleSave}
          onDelete={handleDelete}
          onClose={() => setForm((prev) => ({ ...prev, open: false }))}
        />
      )}
    </div>
  )
}

export default App
