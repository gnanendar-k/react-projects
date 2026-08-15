# Chat App

A browser-only chat app built with React 19, TypeScript, and Vite: a rule-based
bot ("Chatty") replies to keyword messages while your conversations persist in
localStorage. No server, no network, no external API — every reply is computed
locally in `src/utils/bot.ts`.

## Features

- Multi-conversation sidebar with create, select, and delete (`src/components/Sidebar/Sidebar.tsx`)
- Rule-based simulated bot replies with a randomized "typing" delay (`src/utils/bot.ts`, `src/hooks/useBotPipeline.ts`)
- FIFO reply queue so rapid sends still get answered in order (`src/hooks/useBotPipeline.ts`)
- Typing indicator (three animated dots) while a reply is pending (`src/components/ChatWindow/MessageList.tsx`)
- Auto-scroll to the latest message when the user is near the bottom, plus a "New messages" jump button (`src/components/ChatWindow/ChatWindow.tsx`)
- Auto-growing composer textarea; Enter sends, Shift+Enter is a newline, IME-safe (`src/components/ChatWindow/Composer.tsx`)
- Day dividers ("Today", "Yesterday") and per-message timestamps (`src/utils/time.ts`)
- Conversations and active-chat selection persisted in localStorage (`src/hooks/useLocalStorageState.ts`)
- Conversations auto-renamed from the first user message (first 40 characters) (`src/hooks/useConversations.ts`)
- Empty state prompting a new chat when no conversation is selected (`src/components/ChatWindow/ChatWindow.tsx`)
- Light/dark theme via CSS variables and `prefers-color-scheme` (`src/index.css`)

## Run it

```
npm install
npm run dev
```

Other scripts from `package.json`: `npm run build` (type-check + Vite build),
`npm run preview`, `npm run lint` (oxlint).

## Key files

| Path | What it does |
| --- | --- |
| `src/main.tsx` | Mounts `<App />` into `#root` under `<StrictMode>`. |
| `src/App.tsx` | Composition root: wires conversations state to the bot pipeline and renders `Sidebar` + `ChatWindow`. |
| `src/types.ts` | Shared types: `Role`, `ChatMessage`, `Conversation`, `NewMessage`. |
| `src/hooks/useLocalStorageState.ts` | Generic `useState` variant that lazily reads and syncs a value to `localStorage`. |
| `src/hooks/useConversations.ts` | Conversations state: create/select/remove, append messages, rename from first message. |
| `src/hooks/useBotPipeline.ts` | FIFO queue of pending user messages; runs each through the bot on a timer and exposes a typing state. |
| `src/utils/bot.ts` | `botReply()` — keyword rules, time/date answers, and fallback replies. |
| `src/utils/time.ts` | `formatTime`, `isSameDay`, `dayLabel` for timestamps and day dividers. |
| `src/components/Sidebar/Sidebar.tsx` | Conversation list, sorted by most recently updated, with preview and delete. |
| `src/components/ChatWindow/ChatWindow.tsx` | Message area container: header, scroll handling, jump-to-bottom, empty state. |
| `src/components/ChatWindow/MessageList.tsx` | Renders bubbles, day dividers, and the typing indicator. |
| `src/components/ChatWindow/Composer.tsx` | Controlled textarea + Send button. |

## Architecture

`App` owns no local state itself; it calls `useConversations` (the single source
of truth for data) and `useBotPipeline` (the async reply engine), then passes
plain props and callbacks down into presentational components. Messages flow one
way: the user types in `Composer`, `App.handleSend` appends the user message and
enqueues the bot pipeline, and the pipeline calls `handleReply`, which appends
the bot message.

```
src/
  main.tsx                  entry point
  App.tsx                   composition root
  types.ts                  shared types
  hooks/                    useLocalStorageState, useConversations, useBotPipeline
  utils/                    bot (reply rules), time (formatting)
  components/
    Sidebar/                Sidebar.tsx + sidebar.css
    ChatWindow/             ChatWindow, MessageList, Composer + chat-window.css
  index.css, App.css        global variables/theme, layout
```

There is no router, no network layer, no WebSockets, and no state library —
everything is local React state (persisted to localStorage) plus
`setTimeout`-driven replies.

## Docs

See [docs/BUILDING.md](docs/BUILDING.md) for a basics-to-advanced walkthrough of
how this app is built.
