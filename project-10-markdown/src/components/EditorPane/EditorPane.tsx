import './editor-pane.css'

interface EditorPaneProps {
  content: string
  onChange: (content: string) => void
}

function EditorPane({ content, onChange }: EditorPaneProps) {
  return (
    <div className="editor-pane">
      <label className="sr-only" htmlFor="markdown-source">
        Markdown source
      </label>
      <textarea
        id="markdown-source"
        className="editor-pane__textarea"
        value={content}
        placeholder="Write markdown here…"
        spellCheck={false}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  )
}

export default EditorPane
