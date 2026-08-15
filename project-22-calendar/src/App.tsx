import { useCallback, useEffect, useMemo, useState } from 'react'
import { buildSeedEvents } from './data/seed'
import { useLocalStorageState } from './hooks/useLocalStorageState'
import {
  addMonths,
  monthGrid,
  moveEvent,
  occurrences,
  conflictsWith,
  todayStr,
} from './utils/calendar'
import type { CalendarEvent, Occurrence, ViewMode } from './types'
import CalendarHeader from './components/CalendarHeader/CalendarHeader'
import MonthView from './components/MonthView/MonthView'
import AgendaView from './components/AgendaView/AgendaView'
import EventForm from './components/EventForm/EventForm'
import './App.css'

interface FormState {
  open: boolean
  occurrence: Occurrence | null
  date: string
}

function App() {
  const today = useMemo(todayStr, [])
  const now = useMemo(() => new Date(), [])
  const [year, setYear] = useState(now.getUTCFullYear())
  const [month, setMonth] = useState(now.getUTCMonth() + 1)
  const [viewMode, setViewMode] = useState<ViewMode>('month')
  const [events, setEvents] = useLocalStorageState<CalendarEvent[]>('calendar-events', buildSeedEvents)
  const [form, setForm] = useState<FormState>({ open: false, occurrence: null, date: today })
  const [notice, setNotice] = useState<string | null>(null)

  const days = useMemo(() => monthGrid(year, month), [year, month])
  const monthOccurrences = useMemo(
    () => occurrences(events, days[0], days[days.length - 1]),
    [events, days],
  )

  const occurrencesByDay = useMemo(() => {
    const map = new Map<string, Occurrence[]>()
    for (const item of monthOccurrences) {
      const list = map.get(item.date)
      if (list) list.push(item)
      else map.set(item.date, [item])
    }
    return map
  }, [monthOccurrences])

  useEffect(() => {
    if (notice === null) return
    const id = window.setTimeout(() => setNotice(null), 3200)
    return () => window.clearTimeout(id)
  }, [notice])

  const openNew = useCallback((date: string) => {
    setForm({ open: true, occurrence: null, date })
  }, [])

  const openEdit = useCallback((occurrence: Occurrence) => {
    setForm({ open: true, occurrence, date: occurrence.date })
  }, [])

  const handleSave = useCallback(
    (draft: CalendarEvent) => {
      setEvents((prev) => {
        if (draft.id === 'new') {
          return [...prev, { ...draft, id: crypto.randomUUID() }]
        }
        return prev.map((event) => (event.id === draft.id ? draft : event))
      })
      setForm((prev) => ({ ...prev, open: false }))
    },
    [setEvents],
  )

  const handleDelete = useCallback(
    (id: string) => {
      setEvents((prev) => prev.filter((event) => event.id !== id))
      setForm((prev) => ({ ...prev, open: false }))
    },
    [setEvents],
  )

  const handleMove = useCallback(
    (eventId: string, fromDate: string, toDate: string) => {
      if (fromDate === toDate) return
      const event = events.find((item) => item.id === eventId)
      if (!event) return
      const candidate = moveEvent(event, toDate)
      if (conflictsWith(events, candidate)) {
        setNotice('Move blocked — that day has a time conflict.')
        return
      }
      setEvents((prev) => prev.map((item) => (item.id === eventId ? candidate : item)))
    },
    [events, setEvents],
  )

  const goTo = (delta: number) => {
    const next = addMonths(year, month, delta)
    setYear(next.year)
    setMonth(next.month)
  }

  return (
    <div className="app">
      <header className="app__header">
        <span className="app__logo">◷</span>
        <CalendarHeader
          year={year}
          month={month}
          viewMode={viewMode}
          onPrev={() => goTo(-1)}
          onNext={() => goTo(1)}
          onToday={() => {
            setYear(now.getUTCFullYear())
            setMonth(now.getUTCMonth() + 1)
          }}
          onViewMode={setViewMode}
          onNewEvent={() => openNew(today)}
        />
      </header>

      {notice && (
        <div className="app__notice" role="status">
          {notice}
        </div>
      )}

      <main className="app__main">
        {viewMode === 'month' ? (
          <MonthView
            year={year}
            month={month}
            occurrencesByDay={occurrencesByDay}
            onNewEvent={openNew}
            onEditEvent={openEdit}
            onMoveEvent={handleMove}
          />
        ) : (
          <AgendaView occurrences={monthOccurrences} onEditEvent={openEdit} />
        )}
      </main>

      {form.open && (
        <EventForm
          events={events}
          occurrence={form.occurrence}
          defaultDate={form.date}
          onSave={handleSave}
          onDelete={handleDelete}
          onClose={() => setForm((prev) => ({ ...prev, open: false }))}
        />
      )}
    </div>
  )
}

export default App
