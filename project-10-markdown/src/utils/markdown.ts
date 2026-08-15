const ESCAPE_MAP: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
}

function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (char) => ESCAPE_MAP[char])
}

// Only allow URLs that are safe to navigate to. Blocks javascript: and
// friends that could execute code when clicked.
const SAFE_URL_PATTERN = /^(https?:|mailto:|#|\/|\.\/|\.\.\/)/i

function safeUrl(raw: string): string {
  const trimmed = raw.trim().replace(/^<|>$/g, '')
  return SAFE_URL_PATTERN.test(trimmed) ? escapeHtml(trimmed) : '#'
}

function inline(text: string): string {
  let out = escapeHtml(text)

  out = out.replace(/`([^`]+)`/g, (_match, code: string) => `<code>${code}</code>`)

  out = out.replace(/\*\*([^*]+)\*\*/g, (_match, strong: string) => `<strong>${strong}</strong>`)
  out = out.replace(/__([^_]+)__/g, (_match, strong: string) => `<strong>${strong}</strong>`)
  out = out.replace(
    /(^|[^*])\*([^*\s][^*]*?)\*/g,
    (_match, before: string, em: string) => `${before}<em>${em}</em>`,
  )

  out = out.replace(
    /!\[([^\]]*)\]\(([^)]+)\)/g,
    (_match, alt: string, url: string) => `<img src="${safeUrl(url)}" alt="${alt}" />`,
  )
  out = out.replace(
    /\[([^\]]*)\]\(([^)]+)\)/g,
    (_match, label: string, url: string) => `<a href="${safeUrl(url)}">${label}</a>`,
  )

  return out
}

interface ListBlock {
  type: 'ul' | 'ol'
  items: string[]
}

function renderList(list: ListBlock): string {
  const body = list.items.map((item) => `<li>${inline(item)}</li>`).join('')
  return `<${list.type}>${body}</${list.type}>`
}

/**
 * Renders a markdown subset to HTML. User input is escaped before any
 * markup is applied, so the output never contains raw user HTML — the
 * result is safe to insert via `dangerouslySetInnerHTML`.
 */
export function renderMarkdown(source: string): string {
  const lines = source.split(/\r?\n/)
  const blocks: string[] = []
  const paragraph: string[] = []
  let codeLines: string[] = []
  let inCode = false
  let list: ListBlock | null = null

  const flushParagraph = () => {
    if (paragraph.length > 0) {
      blocks.push(`<p>${inline(paragraph.join('<br>'))}</p>`)
      paragraph.length = 0
    }
  }

  const flushList = () => {
    if (list) {
      blocks.push(renderList(list))
      list = null
    }
  }

  for (const rawLine of lines) {
    const line = rawLine.replace(/\s+$/, '')

    if (line.startsWith('```')) {
      if (inCode) {
        blocks.push(`<pre><code>${escapeHtml(codeLines.join('\n'))}</code></pre>`)
        codeLines = []
        inCode = false
      } else {
        flushParagraph()
        flushList()
        inCode = true
      }
      continue
    }

    if (inCode) {
      codeLines.push(line)
      continue
    }

    if (line.trim() === '') {
      flushParagraph()
      flushList()
      continue
    }

    if (/^#{1,6}\s/.test(line)) {
      flushParagraph()
      flushList()
      const level = line.match(/^#+/)![0].length
      blocks.push(`<h${level}>${inline(line.slice(level).trim())}</h${level}>`)
      continue
    }

    if (/^>\s?/.test(line)) {
      flushParagraph()
      flushList()
      blocks.push(`<blockquote>${inline(line.replace(/^>\s?/, ''))}</blockquote>`)
      continue
    }

    const unordered = line.match(/^[-*+]\s+(.*)$/)
    if (unordered) {
      flushParagraph()
      if (!list || list.type !== 'ul') {
        flushList()
        list = { type: 'ul', items: [] }
      }
      list.items.push(unordered[1])
      continue
    }

    const ordered = line.match(/^\d+[.)]\s+(.*)$/)
    if (ordered) {
      flushParagraph()
      if (!list || list.type !== 'ol') {
        flushList()
        list = { type: 'ol', items: [] }
      }
      list.items.push(ordered[1])
      continue
    }

    if (/^(-{3,}|\*{3,}|_{3,})$/.test(line)) {
      flushParagraph()
      flushList()
      blocks.push('<hr>')
      continue
    }

    flushList()
    paragraph.push(line)
  }

  if (inCode) {
    blocks.push(`<pre><code>${escapeHtml(codeLines.join('\n'))}</code></pre>`)
  }
  flushList()
  flushParagraph()

  return blocks.join('\n')
}
