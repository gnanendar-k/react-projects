# Building Todo App — from basics to advanced

This walkthrough follows the real source of the Todo App in `project-03-todo`, written for a developer on a React roadmap that moves from "render something" to "manage real state in a well-structured component tree." It covers booting, JSX, props and callbacks, lifted state, a persistence hook, and plain-CSS styling — every claim maps to a real file under `src/`.

## 1. Basics — the foundation

### Entry point
Execution starts in `index.html`, which loads `/src/main.tsx` and mounts React into the `#root` div:
`src/main.tsx`:
```tsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
```
`createRoot(...).render(...)` is the modern React way to attach a component tree to the DOM; `<StrictMode>` enables extra dev-time checks and has no effect on production builds.

### Components and JSX
`App` is the root component. It renders a `<main>` and delegates to the feature component:
`src/App.tsx`:
```tsx
function App() {
  return (
    <main className="app">
      <TodoApp />
    </main>
  )
}
```
Components are functions that return JSX; props are passed like HTML attributes. The simplest component, `TodoHeader`, receives one prop:
`src/components/TodoHeader/TodoHeader.tsx`:
```tsx
function TodoHeader({ activeCount }: TodoHeaderProps) {
  return (
    <header className="todo-header">
      <h1 className="todo-header__title">Todos</h1>
      ...
```

### Shared types
`src/types.ts` defines the domain model. Note how `TodoInput` derives from `Todo` with `Omit` — the form supplies everything except the fields the app generates:
`src/types.ts`:
```ts
export type TodoPriority = 'low' | 'medium' | 'high'
export type TodoFilter = 'all' | 'active' | 'completed'

export interface Todo {
  id: string
  text: string
  completed: boolean
  priority: TodoPriority
  dueDate: string | null
  createdAt: number
}

export type TodoInput = Omit<Todo, 'id' | 'completed' | 'createdAt'>
```

## 2. State and interaction

### Controlled inputs with useState
`TodoForm` is a "controlled" form: the inputs (`text`, `priority`, `dueDate`) are driven by React state, so the component always knows what the user typed. The submit button stays disabled until there is real text:
`src/components/TodoForm/TodoForm.tsx`:
```tsx
const [text, setText] = useState('')
const [priority, setPriority] = useState<TodoPriority>('medium')
const canSubmit = text.trim().length > 0

function handleSubmit(event: FormEvent<HTMLFormElement>) {
  event.preventDefault()
  if (!canSubmit) return
  onAdd({ text: text.trim(), priority, dueDate: dueDate || null })
  setText('')
  ...
}
```
The form never mutates app data — it calls the `onAdd` prop with a fresh `TodoInput` and resets its own fields.

### Lifting state up
The `todos` array lives in `TodoApp`, not `TodoForm`. The list, filters, and counts all need the same data, so the closest common ancestor owns it and passes handlers down as callbacks:
`src/components/TodoApp/TodoApp.tsx`:
```tsx
const [todos, setTodos] = useLocalStorageState<Todo[]>('todos', seedTodos)
const [filter, setFilter] = useState<TodoFilter>('all')
const [search, setSearch] = useState('')
...
function addTodo(input: TodoInput) {
  const todo: Todo = { ...input, id: crypto.randomUUID(), completed: false, createdAt: Date.now() }
  setTodos((current) => [...current, todo])
}
...
<TodoList todos={visibleTodos} hasAnyTodos={totalCount > 0} onToggle={toggleTodo} ... />
```
Updates use the functional form of `setTodos` and treat state as immutable: spread plus `map`/`filter` return new arrays instead of mutating the old one.

### Derived state
Counts are not stored; they are recomputed every render from the single source of truth:
`src/components/TodoApp/TodoApp.tsx`:
```tsx
const totalCount = todos.length
const activeCount = todos.filter((todo) => !todo.completed).length
const completedCount = totalCount - activeCount
```

### Conditional rendering and keys
`TodoList` picks between an empty-state message and the `<ul>`:
`src/components/TodoList/TodoList.tsx`:
```tsx
if (todos.length === 0) {
  return <p className="todo-list__empty">
    {hasAnyTodos ? 'No todos match your filters.' : 'Add your first todo above.'}
  </p>
}
return (
  <ul className="todo-list">
    {todos.map((todo) => (
      <TodoItem key={todo.id} todo={todo} onToggle={onToggle} ... />
    ))}
  </ul>
)
```
Each row gets a stable `key` (`todo.id`), which lets React reconcile the list efficiently when items are added or removed.

## 3. Deeper patterns
This project is deliberately small, so the advanced surface is short — but three patterns are worth studying.

### A custom hook: useLocalStorageState
`src/hooks/useLocalStorageState.ts` wraps `useState` and `useEffect` to persist serializable state to `localStorage`. Its lazy initializer reads the stored value, and an effect writes it back on every change:
```tsx
export function useLocalStorageState<T>(key: string, initialValue: T | (() => T)) {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key)
      if (raw !== null) return JSON.parse(raw) as T
    } catch {
      // Corrupted or unreadable storage: fall through to the initial value.
    }
    return typeof initialValue === 'function' ? (initialValue as () => T)() : initialValue
  })

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      // Storage unavailable (private mode / quota): fail silently.
    }
  }, [key, value])

  return [value, setValue] as const
}
```
Two details: `initialValue` may be a function (so `seedTodos` runs lazily), and the `as const` return keeps `setValue`'s `Dispatch<SetStateAction<T>>` type when destructured.

### Memoizing derived data
Filtering is pure and only depends on `todos`, `filter`, and `search`, so it is wrapped in `useMemo` to avoid recomputation on unrelated re-renders:
`src/components/TodoApp/TodoApp.tsx`:
```tsx
const visibleTodos = useMemo(() => {
  const query = search.trim().toLowerCase()
  return todos.filter((todo) => {
    const matchesFilter =
      filter === 'all' ? true : filter === 'active' ? !todo.completed : todo.completed
    const matchesSearch = query === '' || todo.text.toLowerCase().includes(query)
    return matchesFilter && matchesSearch
  })
}, [todos, filter, search])
```

### Local UI state and event propagation
`TodoItem` mixes app-level actions (via props) with purely local UI state (`editing`, `draft`) no other component needs. It stops click propagation so the row's `onClick` toggle does not fire when buttons are pressed:
`src/components/TodoItem/TodoItem.tsx`:
```tsx
const [editing, setEditing] = useState(false)
const [draft, setDraft] = useState(todo.text)
...
<button type="button" className="todo-item__button" onClick={(event) => {
  event.stopPropagation()
  setDraft(todo.text)
  setEditing(true)
}}>
```
Inline editing follows a small state machine: Enter saves (`handleSave`), Escape cancels (`handleCancel`), and the checkbox's `onChange` is guarded by `stopPropagation` so toggling does not double-fire.

## 4. Architecture and data flow

### Unidirectional data flow
`TodoApp` is the single owner of state. Data flows down via props; user intent flows back up via callbacks (`onAdd`, `onToggle`, `onEdit`, `onDelete`, `onFilterChange`, `onSearchChange`, `onClearCompleted`). Every other component is presentational:
```
TodoApp                    state owner + handlers
  TodoHeader               props only (activeCount)
  TodoForm                 calls onAdd
  TodoFilters              calls onFilterChange / onSearchChange
  TodoList                 maps todos -> TodoItem
    TodoItem               calls onToggle / onEdit / onDelete
  TodoFooter               calls onClearCompleted
```
Because state lives in one place, the list, the counts, and the filters can never disagree about the data.

### Folder structure and CSS
Each feature component lives in its own folder with its CSS co-located (`src/components/TodoForm/TodoForm.tsx` + `TodoForm.css`). Global styling (fonts, CSS variables, resets) lives in `src/index.css`, app-level layout in `src/App.css`. Class names follow a BEM-ish convention (`todo-item__button`, `todo-item--completed`), keeping selectors scoped per component.

## 5. Taking it further
The codebase is intentionally simple; do not force patterns into it. Honest next steps that build directly on what exists:

- **Tests.** None exist yet. The `visibleTodos` filtering in `TodoApp.tsx` and the persistence logic in `useLocalStorageState.ts` are pure and easy to unit-test once a runner is added.
- **Split state further.** If filtering or search grows, the `useMemo` block could move into a dedicated hook (e.g. `useFilteredTodos`) following the same shape as `useLocalStorageState`.
- **Editing beyond text.** `TodoItem`'s `editing`/`draft` state could be generalized to edit priority and due date, not just `text`.
- **Data layer.** Todos live only in `localStorage` via `useLocalStorageState`. Swapping that hook's internals for a fetch-based API is the natural migration path to a backend.
- **Accessibility polish.** `TodoItem` already uses `aria-label` and `aria-pressed`; a natural follow-up is full keyboard-only operation and focus management for the edit input (`autoFocus` is already present).

Working through these files from `main.tsx` up to `TodoApp` — then modifying each component in turn — is a complete beginner-to-advanced loop in miniature.
