import type { Column, TagId } from '../types'

export const COLUMNS: Column[] = [
  { id: 'backlog', title: 'Backlog' },
  { id: 'todo', title: 'To Do' },
  { id: 'in-progress', title: 'In Progress' },
  { id: 'done', title: 'Done' },
]

export interface Tag {
  id: TagId
  label: string
  color: string
}

export const TAGS: Tag[] = [
  { id: 'feature', label: 'Feature', color: '#8b5cf6' },
  { id: 'bug', label: 'Bug', color: '#ef4444' },
  { id: 'chore', label: 'Chore', color: '#64748b' },
  { id: 'design', label: 'Design', color: '#ec4899' },
  { id: 'idea', label: 'Idea', color: '#f59e0b' },
]

const TAG_MAP = new Map(TAGS.map((tag) => [tag.id, tag]))

export function tagById(id: TagId): Tag {
  return TAG_MAP.get(id) ?? TAGS[0]
}
