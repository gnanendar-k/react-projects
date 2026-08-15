# Building Markdown Editor — from basics to advanced

This tutorial walks through the Markdown Editor app from the entry point to its
trickiest part: safely rendering user-written markdown to HTML. Every claim maps
to a real file in this repository.

Notably, `package.json` lists no markdown library — only `react` and
`react-dom`. The renderer in `src/utils/markdown.ts` is written from scratch, a
good study of a small parser and a safe HTML pipeline built by hand.

## 1. Basics — the foundation

### 1.1 The HTML shell and the React entry point

`index.html` provides a bare page with a single mount point, and `src/main.tsx`
mounts the tree with `createRoot(document.getElementById('root')!).render(
<StrictMode><App /></StrictMode>)`. `<StrictMode>` double-invokes renders and
effects in dev — relevant once the app talks to localStorage in section 2.

### 1.2 A component is a function returning JSX

`src/App.tsx` is the single top-level component. It destructures everything it
needs from `useDocuments()`, then returns a header plus a body: a `Sidebar` and
either the editor/preview panes or an empty state:

```tsx
{selected ? (
  <main className="app__panes">
    <EditorPane
      content={selected.content}
      onChange={(content) => updateContent(selected.id, content)}
    />
    <PreviewPane content={selected.content} />
  </main>
) : (
  ... empty state ...
)}
```

The empty state shows only when no document exists. `src/types.ts` defines the
data model: `Document` with `id`, `title`, `content`, and `updatedAt` fields.

## 2. State and interaction

### 2.1 A controlled textarea

`src/components/EditorPane/EditorPane.tsx` is a controlled component: `value`
comes from props and changes flow back through `onChange` — it never stores its
own copy of the text.

```tsx
<textarea
  id="markdown-source"
  className="editor-pane__textarea"
  value={content}
  placeholder="Write markdown here…"
  spellCheck={false}
  onChange={(event) => onChange(event.target.value)}
/>
```

`App` owns the real state; typing calls `updateContent(selected.id, content)` —
state lives up top, props flow down, events bubble up.

### 2.2 A generic localStorage-backed state hook

`src/hooks/useLocalStorageState.ts` wraps `useState` and `useEffect` so any
state survives a page reload. It reads with a lazy initializer — the function
form of `useState` runs only on first render — and JSON-round-trips the value:

```ts
const [value, setValue] = useState<T>(() => {
  try {
    const raw = localStorage.getItem(key)
    if (raw !== null) return JSON.parse(raw) as T
  } catch {
    // Corrupted or unreadable storage: fall through to the initial value.
  }
  return typeof initialValue === 'function'
    ? (initialValue as () => T)()
    : initialValue
})
```

A `useEffect` writes the value back on every change. The `try/catch` blocks are
deliberate — `localStorage` can throw in private browsing or when quota is
exceeded, and the idempotent write makes `StrictMode`'s double effect harmless.

### 2.3 The useDocuments hook — real features live here

`src/hooks/useDocuments.ts` stores the document list and the selected id via two
`useLocalStorageState` calls, then derives the selected document instead of
keeping a second copy:

```ts
const selected = documents.find((doc) => doc.id === selectedId) ?? documents[0] ?? null
```

`documents[0]` is a fallback so a selection is never stale after a deletion;
`?? null` handles the empty case. New documents are unshifted to the front:

```ts
const create = useCallback(() => {
  const doc: Document = {
    id: crypto.randomUUID(),
    title: 'Untitled document',
    content: '',
    updatedAt: new Date().toISOString(),
  }
  setDocuments((current) => [doc, ...current])
  setSelectedId(doc.id)
}, [setDocuments, setSelectedId])
```

`crypto.randomUUID()` is a built-in, dependency-free id generator. Every other
mutation (`rename`, `updateContent`) uses `setDocuments((current) => ...)` with
a `map` that immutably replaces only the matching document and stamps
`updatedAt` — the header shows
`Saved {new Date(selected.updatedAt).toLocaleTimeString()}` (see `src/App.tsx`).

`src/components/Sidebar/Sidebar.tsx` receives callbacks as props; its delete
button calls `event.stopPropagation()` so it does not also select the item.

## 3. Deeper patterns

### 3.1 Rendering HTML safely

This is the heart of the app: user markdown becomes an HTML string inserted via
`dangerouslySetInnerHTML`, React's raw-HTML escape hatch — used carelessly it
enables XSS. This app escapes first, before any markdown transformation:

```ts
function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (char) => ESCAPE_MAP[char])
}
```

### 3.2 Safe URLs

Links and images are where a vulnerability could sneak back in, so the URL
scheme is validated:

```ts
const SAFE_URL_PATTERN = /^(https?:|mailto:|#|\/|\.\/|\.\.\/)/i

function safeUrl(raw: string): string {
  const trimmed = raw.trim().replace(/^<|>$/g, '')
  return SAFE_URL_PATTERN.test(trimmed) ? escapeHtml(trimmed) : '#'
}
```

Non-http(s)/mailto/hash/relative URLs are replaced with `#`, blocking
`javascript:` links.

### 3.3 A hand-written markdown parser

`renderMarkdown` is a line-based, stateful parser that switches between
paragraph, fenced-code, and list modes via an `inCode` flag and a `ListBlock`.
Headings become `<h1>`..`<h6>` via regex; fenced code blocks buffer and escape
their lines so code cannot inject HTML either:

```ts
if (line.startsWith('```')) {
  if (inCode) {
    blocks.push(`<pre><code>${escapeHtml(codeLines.join('\n'))}</code></pre>`)
    ...
  } else {
    ...
  }
}
```

Inline styles, links, and images are applied by chained regex replacements
inside `inline()`, always after escaping; paragraphs are flushed with `<br>`
joins. `src/components/PreviewPane/PreviewPane.tsx` memoizes the parse and the
word count with `useMemo(() => renderMarkdown(content), [content])` so they only
re-run when `content` changes.

## 4. Architecture and data flow

State lives in `useDocuments()` — `documents` and `selectedId`, both persisted
to localStorage:

- `useDocuments()` owns all document logic and exposes actions (`select`,
  `create`, `rename`, `updateContent`, `remove`); `App.tsx` wires them to
  presentational components that never mutate shared state.
- `Sidebar` maps documents to items and calls `onSelect`/`onCreate`/`onDelete`;
  `EditorPane` calls `updateContent` on every keystroke; `PreviewPane` renders
  `renderMarkdown(content)`.
- `src/utils/markdown.ts` is a pure function layer (string in -> string out)
  with no React imports, so it is easy to test and reuse.

Each component folder holds its TSX plus a co-located CSS file; hooks and utils
sit apart (see the README tree). Styling uses BEM class names
(`app__header`, `sidebar__item--active`), CSS custom properties in
`src/index.css`, and a `prefers-color-scheme` dark theme that swaps the same
variables — no CSS framework involved.

## 5. Taking it further

Part of the roadmap is knowing what a tool does not do. Honest gaps, and where
to go next:

- **No markdown library.** `package.json` has only `react` and `react-dom`.
  For full CommonMark (tables, strikethrough, nested lists, autolinks), reach
  for `marked` or `remark` — but keep the escape-before-parse contract that
  `src/utils/markdown.ts` establishes.
- **No syntax highlighting** — `<pre><code>` is emitted as plain text.
- **No undo/redo, no export/download** — the only persistence signal is the
  "Saved" timestamp in the header.
- **No routing** — a single-screen app; deep links would need a router or a
  hash-based id.
- **No tests** — `renderMarkdown` and `useLocalStorageState` are prime unit-test
  candidates.
- **Hand-rolled CSS** — fixed grid layout; the panes are not resizable.

Each of these is a natural next project on the roadmap, building directly on
patterns already present: controlled components, derived state, custom hooks,
and the escape-before-parse approach to user-generated HTML.
