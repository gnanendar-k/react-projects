import { addDays, startOfWeek, toUtcMs } from '../utils/calendar'
import type { CalendarEvent } from '../types'

/** The next occurrence of a weekday (1=Mon..7=Sun) strictly after the given date. */
export function nextWeekday(key: string, weekday: number): string {
  const current = new Date(toUtcMs(key)).getUTCDay()
  const isoWeekday = current === 0 ? 7 : current
  let delta = (weekday - isoWeekday + 7) % 7
  if (delta === 0) delta = 7
  return addDays(key, delta)
}

function nowIso(): string {
  return new Date().toISOString().slice(0, 10)
}

export function buildSeedEvents(): CalendarEvent[] {
  const today = nowIso()
  const monday = startOfWeek(today)
  const events: CalendarEvent[] = [
    {
      id: 'seed-standup',
      title: 'Weekly standup',
      date: nextWeekday(today, 1),
      allDay: false,
      start: '09:30',
      end: '10:00',
      color: '#6366f1',
      recurring: true,
    },
    {
      id: 'seed-review',
      title: 'Project review',
      date: nextWeekday(today, 5),
      allDay: false,
      start: '15:00',
      end: '16:00',
      color: '#0ea5e9',
      recurring: true,
    },
    {
      id: 'seed-dentist',
      title: 'Dentist',
      date: addDays(today, 2),
      allDay: false,
      start: '13:00',
      end: '14:00',
      color: '#ec4899',
      recurring: false,
    },
    {
      id: 'seed-lunch',
      title: 'Team lunch',
      date: addDays(today, 3),
      allDay: true,
      start: null,
      end: null,
      color: '#f59e0b',
      recurring: false,
    },
    {
      id: 'seed-focus',
      title: 'Deep work block',
      date: today,
      allDay: false,
      start: '14:00',
      end: '16:00',
      color: '#10b981',
      recurring: false,
    },
    {
      id: 'seed-party',
      title: 'Birthday party',
      date: addDays(monday, 9),
      allDay: true,
      start: null,
      end: null,
      color: '#8b5cf6',
      recurring: false,
    },
  ]
  return events
}
