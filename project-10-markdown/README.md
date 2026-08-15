# Markdown Editor

A browser-based markdown editor with a live preview pane, multiple documents
persisted to localStorage, and a built-in markdown renderer — no third-party
markdown library required.

## Features

- Split-pane layout: type on the left, see the rendered preview on the right
  (`src/App.tsx`, `src/components/EditorPane`, `src/components/PreviewPane`)
- Multiple documents managed from a sidebar: create, rename, select, and delete
  (`src/components/Sidebar/Sidebar.tsx`, `src/hooks/useDocuments.ts`)
- Documents and the selected id persist to localStorage and are restored on
  reload (`src/hooks/useLocalStorageState.ts`)
- Hand-written markdown-subset renderer supporting headings, bold, italic,
  inline code, fenced code blocks, links, images, lists, blockquotes, and
  horizontal rules (`src/utils/markdown.ts`)
- Output is escaped before rendering, so raw user HTML is never injected;
  link and image URLs are restricted to safe schemes
- Live character and word count in the preview footer
  (`src/components/PreviewPane/PreviewPane.tsx`)
- Dark mode via `prefers-color-scheme` swapping CSS custom properties
  (`src/index.css`)
- Accessibility touches: `aria-label`s, a visually hidden label for the
  textarea, and visible keyboard-focus styles

## Run it

```sh
npm install
npm run dev
```

Other scripts from `package.json`: `npm run build` (TypeScript check then Vite
build), `npm run lint` (oxlint), `npm run preview` (serve the built app).

## Key files

| Path | What it does |
| --- | --- |
| `src/main.tsx` | Entry point; mounts `<App />` inside `<StrictMode>` |
| `src/App.tsx` | Top-level layout: header, sidebar, editor/preview panes or empty state |
| `src/types.ts` | The `Document` interface (`id`, `title`, `content`, `updatedAt`) |
| `src/hooks/useLocalStorageState.ts` | Generic hook persisting any state to localStorage |
| `src/hooks/useDocuments.ts` | Document CRUD: create, select, rename, update content, delete |
| `src/utils/markdown.ts` | HTML escaping, safe-URL filtering, markdown-subset-to-HTML renderer |
| `src/components/Sidebar/Sidebar.tsx` | Document list with new/select/delete buttons |
| `src/components/EditorPane/EditorPane.tsx` | Controlled `<textarea>` for markdown source |
| `src/components/PreviewPane/PreviewPane.tsx` | Rendered HTML plus char/word count |
| `index.html` | HTML shell with `<title>Markdown Editor</title>` |

## Architecture

State lives in `useDocuments()`, a custom hook that wraps the generic
`useLocalStorageState` hook. `App` passes state and callbacks down to
presentational components (`Sidebar`, `EditorPane`, `PreviewPane`), keeping the
panes as controlled components. The markdown renderer in `src/utils/markdown.ts`
is a pure function — source text in, HTML string out — with all user input
escaped before any markup is applied.

```
src/
  App.tsx
  main.tsx
  types.ts
  components/
    EditorPane/
    PreviewPane/
    Sidebar/
  hooks/
    useDocuments.ts
    useLocalStorageState.ts
  utils/
    markdown.ts
```

## Docs

See docs/BUILDING.md for a basics-to-advanced walkthrough of how this app is
built.
