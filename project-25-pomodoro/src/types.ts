export type Phase = 'work' | 'short' | 'long'

export interface Settings {
  workMinutes: number
  shortBreak: number
  longBreak: number
  longEvery: number
}

export const DEFAULT_SETTINGS: Settings = {
  workMinutes: 25,
  shortBreak: 5,
  longBreak: 15,
  longEvery: 4,
}

export interface FocusLog {
  /** date key -> minutes focused + pomodoros completed that day */
  [date: string]: { focusMinutes: number; pomodoros: number }
}

export interface ChartDatum {
  date: string
  minutes: number
  label: string
}
