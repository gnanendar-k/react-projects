import { useCallback } from 'react'
import { useLocalStorageState } from './useLocalStorageState'
import type { Document } from '../types'

const WELCOME_DOC: Document = {
  id: 'welcome',
  title: 'Welcome to Markdown',
  updatedAt: new Date().toISOString(),
  content: `# Markdown Editor

This is your first document. Everything you write here is saved to your browser and rendered live on the right.

## Try these

- **Bold** and *italic* text
- \`inline code\` and fenced code blocks
- [Links](https://react.dev/) and lists

> Tip: click a card to flip it — in your study app, that is.

---

\`\`\`js
const preview = renderMarkdown(source)
document.body.innerHTML = preview // escaped first, so it is safe
\`\`\`

Use the buttons above to create a new document or delete this one.`,
}

export function useDocuments() {
  const [documents, setDocuments] = useLocalStorageState<Document[]>(
    'markdown-documents',
    [WELCOME_DOC],
  )
  const [selectedId, setSelectedId] = useLocalStorageState<string | null>(
    'markdown-selected',
    WELCOME_DOC.id,
  )

  const selected = documents.find((doc) => doc.id === selectedId) ?? documents[0] ?? null

  const select = useCallback(
    (id: string) => {
      setSelectedId(id)
    },
    [setSelectedId],
  )

  const create = useCallback(() => {
    const doc: Document = {
      id: crypto.randomUUID(),
      title: 'Untitled document',
      content: '',
      updatedAt: new Date().toISOString(),
    }
    setDocuments((current) => [doc, ...current])
    setSelectedId(doc.id)
    return doc
  }, [setDocuments, setSelectedId])

  const rename = useCallback(
    (id: string, title: string) => {
      setDocuments((current) =>
        current.map((doc) =>
          doc.id === id ? { ...doc, title, updatedAt: new Date().toISOString() } : doc,
        ),
      )
    },
    [setDocuments],
  )

  const updateContent = useCallback(
    (id: string, content: string) => {
      setDocuments((current) =>
        current.map((doc) =>
          doc.id === id ? { ...doc, content, updatedAt: new Date().toISOString() } : doc,
        ),
      )
    },
    [setDocuments],
  )

  const remove = useCallback(
    (id: string) => {
      setDocuments((current) => current.filter((doc) => doc.id !== id))
      setSelectedId((current) => (current === id ? null : current))
    },
    [setDocuments, setSelectedId],
  )

  return { documents, selected, selectedId, select, create, rename, updateContent, remove }
}
