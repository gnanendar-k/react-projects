import type { Document } from '../../types'
import './sidebar.css'

interface SidebarProps {
  documents: Document[]
  selectedId: string | null
  onSelect: (id: string) => void
  onCreate: () => void
  onDelete: (id: string) => void
}

function Sidebar({ documents, selectedId, onSelect, onCreate, onDelete }: SidebarProps) {
  return (
    <aside className="sidebar">
      <button type="button" className="sidebar__new" onClick={onCreate}>
        + New document
      </button>

      <nav className="sidebar__list" aria-label="Documents">
        {documents.map((doc) => (
          <div
            key={doc.id}
            className={`sidebar__item${doc.id === selectedId ? ' sidebar__item--active' : ''}`}
          >
            <button type="button" className="sidebar__select" onClick={() => onSelect(doc.id)}>
              <span className="sidebar__title">{doc.title || 'Untitled'}</span>
              <span className="sidebar__preview">{doc.content.replace(/\s+/g, ' ').slice(0, 60) || 'Empty document'}</span>
            </button>
            <button
              type="button"
              className="sidebar__delete"
              aria-label={`Delete ${doc.title || 'document'}`}
              onClick={(event) => {
                event.stopPropagation()
                onDelete(doc.id)
              }}
            >
              ✕
            </button>
          </div>
        ))}
      </nav>
    </aside>
  )
}

export default Sidebar
