import type { GitHubRepo } from '../../types'
import './language-breakdown.css'

interface LanguageCount {
  language: string
  count: number
}

function LanguageBreakdown({ repos }: { repos: GitHubRepo[] }) {
  const totals = new Map<string, number>()
  for (const repo of repos) {
    if (!repo.language) continue
    totals.set(repo.language, (totals.get(repo.language) ?? 0) + 1)
  }

  const rows: LanguageCount[] = [...totals.entries()]
    .map(([language, count]) => ({ language, count }))
    .sort((a, b) => b.count - a.count)

  if (rows.length === 0) {
    return <p className="language-breakdown__empty">No language data available.</p>
  }

  const max = rows[0].count

  return (
    <ul className="language-breakdown">
      {rows.map((row) => (
        <li key={row.language} className="language-breakdown__row">
          <div className="language-breakdown__label">
            <span>{row.language}</span>
            <span className="language-breakdown__count">
              {row.count} repo{row.count === 1 ? '' : 's'}
            </span>
          </div>
          <div className="language-breakdown__track">
            <div
              className="language-breakdown__fill"
              style={{ width: `${(row.count / max) * 100}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  )
}

export default LanguageBreakdown
