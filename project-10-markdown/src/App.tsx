import { useDocuments } from './hooks/useDocuments'
import Sidebar from './components/Sidebar/Sidebar'
import EditorPane from './components/EditorPane/EditorPane'
import PreviewPane from './components/PreviewPane/PreviewPane'
import './app.css'

function App() {
  const { documents, selected, selectedId, select, create, rename, updateContent, remove } =
    useDocuments()

  return (
    <div className="app">
      <header className="app__header">
        <span className="app__brand">Markdown</span>
        {selected && (
          <input
            className="app__title-input"
            value={selected.title}
            aria-label="Document title"
            onChange={(event) => rename(selected.id, event.target.value)}
          />
        )}
        {selected && (
          <span className="app__saved">
            Saved {new Date(selected.updatedAt).toLocaleTimeString()}
          </span>
        )}
      </header>

      <div className="app__body">
        <Sidebar
          documents={documents}
          selectedId={selectedId}
          onSelect={select}
          onCreate={create}
          onDelete={remove}
        />

        {selected ? (
          <main className="app__panes">
            <EditorPane
              content={selected.content}
              onChange={(content) => updateContent(selected.id, content)}
            />
            <PreviewPane content={selected.content} />
          </main>
        ) : (
          <main className="app__empty">
            <h1 className="app__empty-title">No documents</h1>
            <p className="app__empty-text">
              Create your first document to start writing markdown.
            </p>
            <button type="button" className="app__empty-new" onClick={create}>
              New document
            </button>
          </main>
        )}
      </div>
    </div>
  )
}

export default App
