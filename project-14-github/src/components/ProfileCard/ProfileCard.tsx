import { formatCount, formatJoined, withProtocol } from '../../utils/format'
import type { GitHubUser } from '../../types'
import './profile-card.css'

interface ProfileCardProps {
  user: GitHubUser
}

function ProfileCard({ user }: ProfileCardProps) {
  const blog = user.blog ? withProtocol(user.blog) : ''

  return (
    <section className="profile-card">
      <img
        className="profile-card__avatar"
        src={user.avatar_url}
        alt={`${user.login} avatar`}
        referrerPolicy="no-referrer"
        loading="lazy"
      />

      <div className="profile-card__identity">
        <h2 className="profile-card__name">{user.name ?? user.login}</h2>
        <a className="profile-card__login" href={user.html_url} target="_blank" rel="noreferrer">
          @{user.login}
        </a>
        {user.bio && <p className="profile-card__bio">{user.bio}</p>}

        <ul className="profile-card__meta">
          {user.location && <li className="profile-card__meta-item">{user.location}</li>}
          {user.company && (
            <li className="profile-card__meta-item">
              {user.company}
            </li>
          )}
          {blog && (
            <li className="profile-card__meta-item">
              <a href={blog} target="_blank" rel="noreferrer">
                {user.blog}
              </a>
            </li>
          )}
        </ul>
      </div>

      <div className="profile-card__stats">
        <div className="profile-card__stat">
          <span className="profile-card__stat-value">{formatCount(user.followers)}</span>
          <span className="profile-card__stat-label">Followers</span>
        </div>
        <div className="profile-card__stat">
          <span className="profile-card__stat-value">{formatCount(user.following)}</span>
          <span className="profile-card__stat-label">Following</span>
        </div>
        <div className="profile-card__stat">
          <span className="profile-card__stat-value">{formatCount(user.public_repos)}</span>
          <span className="profile-card__stat-label">Repos</span>
        </div>
        <div className="profile-card__stat">
          <span className="profile-card__stat-value">{formatJoined(user.created_at)}</span>
          <span className="profile-card__stat-label">Joined</span>
        </div>
      </div>
    </section>
  )
}

export default ProfileCard
