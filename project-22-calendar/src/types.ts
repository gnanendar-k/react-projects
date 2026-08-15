export interface CalendarEvent {
  id: string
  title: string
  date: string
  allDay: boolean
  start: string | null
  end: string | null
  color: string
  recurring: boolean
}

export interface Occurrence {
  event: CalendarEvent
  date: string
}

export type ViewMode = 'month' | 'agenda'

export const EVENT_COLORS = ['#6366f1', '#0ea5e9', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6']
