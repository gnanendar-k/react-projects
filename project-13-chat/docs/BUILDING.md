# Building Chat App — from basics to advanced

This guide walks through `project-13-chat` ("Chat App") in the order a React
learner would naturally progress: rendering, state, async/effects, then
architecture — all derived from the actual source files.

The app is a browser-only chat UI with a *simulated* bot: no server, no
WebSocket, no `fetch`. The "AI" is `botReply()` in `src/utils/bot.ts`, and the
"realtime" feel comes from a `setTimeout`-based queue in `src/hooks/useBotPipeline.ts`.
It stays small enough to read in one sitting while covering custom hooks,
localStorage persistence, effect cleanup, refs, auto-scroll, and controlled
inputs.

## 1. Basics — the foundation

`index.html` is the Vite shell: a `<div id="root">` plus a script pointing at
`/src/main.tsx`; the title is `<title>Chat App</title>`. `src/main.tsx` is the
first React code the browser runs:
```tsx
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
```
`createRoot` from `react-dom/client` mounts the tree; `<StrictMode>` double-runs
effects in development to surface bugs (hence the safe effect in section 3).

The whole UI is two pieces composed in `src/App.tsx`; every other component
(`MessageList`, `Composer`, plus CSS) is a child of one of them:
```tsx
<Sidebar conversations={conversations} activeId={activeId} ... />
<ChatWindow conversation={active} showTyping={...} onSend={handleSend} ... />
```
Props are the only way data flows down; every component declares them as a
typed interface (`src/components/ChatWindow/ChatWindow.tsx`):
```tsx
interface ChatWindowProps {
  conversation: Conversation | null
  showTyping: boolean
  onSend: (text: string) => void
  onNewChat: () => void
}
```
Data shapes live in `src/types.ts` and are imported everywhere. Timestamps are
ISO strings, not `Date` objects, so they are JSON-serializable for storage:
```ts
export interface Conversation {
  id: string
  title: string
  createdAt: string
  updatedAt: string
  messages: ChatMessage[]
}
```

## 2. State and interaction

### Controlled inputs: the Composer

`src/components/ChatWindow/Composer.tsx` is a controlled textarea — the value
comes from state, and every keystroke updates it:
```tsx
const [value, setValue] = useState('')
...
<textarea value={value} onChange={(event) => setValue(event.target.value)} />
```
Enter sends, Shift+Enter inserts a newline, and `isComposing` avoids sending
during IME composition:
```tsx
if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
  event.preventDefault()
  handleSend()
}
```
`handleSend` trims the text, ignores empty input, calls `onSend`, then clears
the field.

### localStorage-backed state: useLocalStorageState

`src/hooks/useLocalStorageState.ts` wraps `useState`: a lazy initializer reads
`localStorage` once, an `useEffect` writes it back on change, both in `try/catch`
so storage failures degrade gracefully:
```ts
const [value, setValue] = useState<T>(() => {
  const raw = localStorage.getItem(key)
  if (raw !== null) return JSON.parse(raw) as T
  ...
})
useEffect(() => {
  localStorage.setItem(key, JSON.stringify(value))
}, [key, value])
```

### Conversations state: useConversations

`src/hooks/useConversations.ts` owns two pieces of that state and exposes
stable `useCallback` actions:
```ts
const [conversations, setConversations] = useLocalStorageState<Conversation[]>(
  'chat-conversations', [welcomeConversation()],
)
const [activeId, setActiveId] = useLocalStorageState<string | null>(
  'chat-active-id', 'welcome',
)
```
`active` is *derived*, not stored — `conversations.find(...) ?? null`. Actions:
`create` (appends with `crypto.randomUUID()` and selects it), `remove` (filters
and clears `activeId` if needed), `appendMessage` (adds a message with id and
`createdAt`), and `renameFromMessage` (on the first message, titles from
`text.trim().slice(0, 40)`). Updates use the functional form
`setConversations((current) => ...)` to avoid stale closures.

## 3. Deeper patterns

### An async reply pipeline: useBotPipeline

`src/hooks/useBotPipeline.ts` makes the matcher feel async: replies arrive after
a random delay and rapid sends are answered in order via a FIFO queue. The queue,
a "busy" flag, and the timer live in refs because refs survive re-renders without
triggering them:
```ts
const queueRef = useRef<{ conversationId: string; userText: string }[]>([])
const busyRef = useRef(false)
const timerRef = useRef<number | null>(null)
```
`enqueue` pushes work and starts the pump if idle; `processNext` shifts one item,
sets the typing indicator, and schedules the reply:
```ts
const delay = 700 + Math.random() * 1200
timerRef.current = window.setTimeout(() => {
  onReplyRef.current(next.conversationId, botReply(next.userText))
  processNext()
}, delay)
```
`onReplyRef` mirrors the callback on every render ("latest ref") so the timeout
always calls the current `onReply`; a cleanup effect clears the timer on unmount:
```ts
useEffect(() => {
  return () => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current)
  }
}, [])
```
The hook's only state, `typingConversationId`, drives the typing indicator; the
rest is intentionally in refs.

### The bot: bot.ts

`src/utils/bot.ts` exports a pure function, `botReply(userText)`: it lowercases
and trims the input, handles time/date keywords specially, then walks an ordered
`RULES` array and picks a random reply on the first match:
```ts
for (const rule of RULES) {
  if (rule.pattern.test(text)) return pick(rule.replies)
}
return pick(FALLBACKS)
```

### Auto-scroll and "New messages": ChatWindow

`src/components/ChatWindow/ChatWindow.tsx` auto-scrolls only for readers near
the bottom (`nearBottomRef`) and flips a `showJump` state when the user scrolls
away, revealing a smooth-scroll jump button — a ref for scroll state, state for
the UI:
```ts
useEffect(() => {
  const element = containerRef.current
  if (element && nearBottomRef.current) {
    element.scrollTop = element.scrollHeight
  }
}, [conversation?.messages.length, conversation?.id])
```

### Day dividers and typing indicator: MessageList

`src/components/ChatWindow/MessageList.tsx` pushes a divider row before any
message whose day differs from the previous one:
```ts
messages.forEach((message, index) => {
  const previous = messages[index - 1]
  if (!previous || !isSameDay(previous.createdAt, message.createdAt)) {
    rows.push(<div key={`divider-${message.id}`} ...>{dayLabel(message.createdAt)}</div>)
  }
  rows.push(<MessageBubble key={message.id} message={message} />)
})
```
The typing indicator is a conditional row shown when `showTyping` is true — three
`.typing-dot` spans animated by the `typing-bounce` keyframe in `chat-window.css`.
React mounts it; CSS animates it.

## 4. Architecture and data flow

`src/App.tsx` is a composition root that pulls state from hooks and passes plain
values + callbacks down. `handleSend` is the single send entry point:
```tsx
const handleSend = useCallback((text: string) => {
  if (!active) return
  appendMessage(active.id, { role: 'user', text })
  renameFromMessage(active.id, text)
  enqueue(active.id, text)
}, [active, appendMessage, renameFromMessage, enqueue])
```
Flow, one direction:
```
Composer (onSend) --> App.handleSend
  --> useConversations.appendMessage         (user message stored)
  --> useConversations.renameFromMessage     (first message only)
  --> useBotPipeline.enqueue --> setTimeout --> handleReply
  --> useConversations.appendMessage         (bot message stored)
  --> re-render: Sidebar + ChatWindow show the new state
```
State placement: the `Composer` value is component-local; conversation data
lives in `useConversations` (single source of truth); pipeline internals live in
refs; `typingConversationId` is one state everyone reads via the `showTyping` prop.

Styling is plain CSS (no framework). Design tokens live in `src/index.css` as
custom properties (`--bg`, `--surface`, `--accent`, ...) with a dark variant
under `@media (prefers-color-scheme: dark)`. Components use BEM-style class
names (`chat-window__messages`, `sidebar__item--active`) in co-located `*.css`
files; the layout (`flex`, `100svh`) is in `src/App.css`.

## 5. Taking it further

The app is a good base for exercises:

- **Real backend**: replace `botReply` with a `fetch` to an LLM or chat API, keeping `useBotPipeline`'s queue so out-of-order responses cannot race the UI.
- **WebSockets**: swap the `setTimeout` in `processNext` for `socket.onmessage`, with `useEffect` subscriptions instead of the manual queue.
- **List virtualization**: the list renders every bubble (`src/components/ChatWindow/MessageList.tsx`); a virtualizer keeps long histories fast.
- **Error handling**: `appendMessage` is synchronous today; a real API call would add pending, failed, and retry states.
- **Routing**: no router exists — a per-conversation URL would need `react-router` or similar in `App.tsx`.

Whichever direction you take, keep this code's discipline: pure helpers in `src/utils/`, custom hooks for stateful logic, refs for mutable values, and one-way data flow through props.
