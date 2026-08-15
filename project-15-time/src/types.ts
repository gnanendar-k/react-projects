export interface Task {
  id: string
  name: string
  createdAt: string
  runningSince: string | null
}

export interface TimeEntry {
  id: string
  taskId: string
  startedAt: string
  seconds: number
}
