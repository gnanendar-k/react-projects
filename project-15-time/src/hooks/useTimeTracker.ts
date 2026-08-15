import { useCallback, useEffect, useState } from 'react'
import { useLocalStorageState } from './useLocalStorageState'
import type { Task, TimeEntry } from '../types'

function intervalSeconds(startedAt: string, endAt: number): number {
  return Math.max(0, Math.floor((endAt - new Date(startedAt).getTime()) / 1000))
}

export function useTimeTracker() {
  const [tasks, setTasks] = useLocalStorageState<Task[]>('time-tasks', [])
  const [entries, setEntries] = useLocalStorageState<TimeEntry[]>('time-entries', [])
  const [now, setNow] = useState(() => Date.now())

  const runningTask = tasks.find((task) => task.runningSince !== null) ?? null
  const runningId = runningTask?.id ?? null

  useEffect(() => {
    if (!runningId) return
    const id = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(id)
  }, [runningId])

  const commitTask = useCallback(
    (task: Task, endAt: number) => {
      const startedAt = task.runningSince
      if (!startedAt) return
      setEntries((current) => [
        ...current,
        {
          id: crypto.randomUUID(),
          taskId: task.id,
          startedAt,
          seconds: intervalSeconds(startedAt, endAt),
        },
      ])
      setTasks((current) =>
        current.map((item) =>
          item.id === task.id ? { ...item, runningSince: null } : item,
        ),
      )
    },
    [setEntries, setTasks],
  )

  const start = useCallback(
    (taskId: string) => {
      const timestamp = Date.now()
      const running = tasks.find((task) => task.runningSince !== null)
      if (running && running.id !== taskId) {
        commitTask(running, timestamp)
      }
      setTasks((current) =>
        current.map((task) =>
          task.id === taskId ? { ...task, runningSince: new Date(timestamp).toISOString() } : task,
        ),
      )
    },
    [tasks, commitTask, setTasks],
  )

  const stop = useCallback(
    (taskId: string) => {
      const running = tasks.find((task) => task.id === taskId && task.runningSince !== null)
      if (running) commitTask(running, Date.now())
    },
    [tasks, commitTask],
  )

  const addTask = useCallback(
    (name: string) => {
      const trimmed = name.trim()
      if (trimmed === '') return
      setTasks((current) => [
        ...current,
        { id: crypto.randomUUID(), name: trimmed, createdAt: new Date().toISOString(), runningSince: null },
      ])
    },
    [setTasks],
  )

  const renameTask = useCallback(
    (taskId: string, name: string) => {
      const trimmed = name.trim()
      if (trimmed === '') return
      setTasks((current) =>
        current.map((task) => (task.id === taskId ? { ...task, name: trimmed } : task)),
      )
    },
    [setTasks],
  )

  const removeTask = useCallback(
    (taskId: string) => {
      setTasks((current) => current.filter((task) => task.id !== taskId))
      setEntries((current) => current.filter((entry) => entry.taskId !== taskId))
    },
    [setTasks, setEntries],
  )

  const toggle = useCallback(
    (taskId: string) => {
      const task = tasks.find((item) => item.id === taskId)
      if (!task) return
      if (task.runningSince) {
        stop(taskId)
      } else {
        start(taskId)
      }
    },
    [tasks, start, stop],
  )

  return {
    tasks,
    entries,
    now,
    runningTask,
    start,
    stop,
    toggle,
    addTask,
    renameTask,
    removeTask,
  }
}
