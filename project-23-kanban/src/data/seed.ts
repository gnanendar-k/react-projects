import type { Board } from '../types'
import { addDaysKey, todayKey } from '../utils/dates'

/** Static reference board so the app opens with content before any edits. */
export function buildSeedBoard(): Board {
  const today = todayKey()
  return {
    columns: [
      { id: 'col-backlog', title: 'Backlog', color: '#64748b' },
      { id: 'col-progress', title: 'In Progress', color: '#2563eb' },
      { id: 'col-done', title: 'Done', color: '#16a34a', isDone: true },
    ],
    tasks: [
      {
        id: 'seed-empty-states',
        title: 'Design empty states',
        description: 'Sketch guidance for boards with no tasks.',
        labels: ['design'],
        priority: 'low',
        dueDate: null,
        columnId: 'col-backlog',
      },
      {
        id: 'seed-auth',
        title: 'Migrate auth to v2',
        description: 'Swap the session token flow for the new API.',
        labels: ['auth', 'infra'],
        priority: 'high',
        dueDate: addDaysKey(today, 6),
        columnId: 'col-backlog',
      },
      {
        id: 'seed-copy',
        title: 'Write onboarding copy',
        description: 'Three short paragraphs for first-run.',
        labels: ['content'],
        priority: 'medium',
        dueDate: addDaysKey(today, 9),
        columnId: 'col-backlog',
      },
      {
        id: 'seed-flicker',
        title: 'Fix drag flicker',
        description: 'Card jumps while reordering in Safari.',
        labels: ['bug', 'ui'],
        priority: 'high',
        dueDate: addDaysKey(today, -1),
        columnId: 'col-progress',
      },
      {
        id: 'seed-sync',
        title: 'Realtime sync spike',
        description: 'Prototype a CRDT-backed sync layer.',
        labels: ['research'],
        priority: 'medium',
        dueDate: addDaysKey(today, 2),
        columnId: 'col-progress',
      },
      {
        id: 'seed-dark',
        title: 'Dark mode polish',
        description: 'Tune borders and shadows at night.',
        labels: ['ui'],
        priority: 'medium',
        dueDate: null,
        columnId: 'col-progress',
      },
      {
        id: 'seed-ci',
        title: 'Set up CI pipeline',
        description: 'Lint, typecheck and preview deploys on PRs.',
        labels: ['devops'],
        priority: 'medium',
        dueDate: addDaysKey(today, -4),
        columnId: 'col-done',
      },
      {
        id: 'seed-q3',
        title: 'Q3 roadmap',
        description: 'Align on the three shipping themes.',
        labels: ['planning'],
        priority: 'low',
        dueDate: addDaysKey(today, -10),
        columnId: 'col-done',
      },
      {
        id: 'seed-a11y',
        title: 'Accessibility audit',
        description: 'Keyboard paths and contrast fixes.',
        labels: ['a11y'],
        priority: 'high',
        dueDate: addDaysKey(today, -7),
        columnId: 'col-done',
      },
    ],
  }
}
