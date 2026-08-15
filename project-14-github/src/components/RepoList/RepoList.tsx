import { formatCount, formatUpdated } from '../../utils/format'
import type { GitHubRepo } from '../../types'
import './repo-list.css'

interface RepoListProps {
  repos: GitHubRepo[]
}

function RepoList({ repos }: RepoListProps) {
  const sorted = [...repos]
    .filter((repo) => !repo.fork)
    .sort((a, b) => b.stargazers_count - a.stargazers_count)

  if (sorted.length === 0) {
    return <p className="repo-list__empty">No public repositories found.</p>
  }

  return (
    <ul className="repo-list">
      {sorted.map((repo) => (
        <li key={repo.name} className="repo-list__item">
          <h3 className="repo-list__name">
            <a href={repo.html_url} target="_blank" rel="noreferrer">
              {repo.name}
            </a>
          </h3>
          {repo.description && <p className="repo-list__description">{repo.description}</p>}

          {repo.topics.length > 0 && (
            <div className="repo-list__topics">
              {repo.topics.slice(0, 5).map((topic) => (
                <span key={topic} className="repo-list__topic">
                  {topic}
                </span>
              ))}
            </div>
          )}

          <div className="repo-list__meta">
            {repo.language && <span className="repo-list__language">{repo.language}</span>}
            <span className="repo-list__stat">★ {formatCount(repo.stargazers_count)}</span>
            <span className="repo-list__stat">⑂ {formatCount(repo.forks_count)}</span>
            <span className="repo-list__updated">Updated {formatUpdated(repo.updated_at)}</span>
          </div>
        </li>
      ))}
    </ul>
  )
}

export default RepoList
