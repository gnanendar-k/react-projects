import { useMemo } from 'react'
import { renderMarkdown } from '../../utils/markdown'
import './preview-pane.css'

interface PreviewPaneProps {
  content: string
}

function countWords(text: string): number {
  return text.trim() === '' ? 0 : text.trim().split(/\s+/).length
}

function PreviewPane({ content }: PreviewPaneProps) {
  const html = useMemo(() => renderMarkdown(content), [content])
  const wordCount = useMemo(() => countWords(content), [content])

  return (
    <section className="preview-pane" aria-label="Preview">
      {content.trim() === '' ? (
        <div className="preview-pane__empty">Nothing to preview yet.</div>
      ) : (
        <div
          className="preview-pane__body"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      )}
      <footer className="preview-pane__status">
        {content.length.toLocaleString()} characters · {wordCount.toLocaleString()} words
      </footer>
    </section>
  )
}

export default PreviewPane
