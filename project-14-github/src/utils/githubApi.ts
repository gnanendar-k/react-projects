import type { GitHubProfile, GitHubRepo, GitHubUser, ProfileError } from '../types'

const API_HEADERS = { Accept: 'application/vnd.github+json' }

function networkError(): ProfileError {
  return { type: 'network', message: 'Could not reach the GitHub API. Check your connection and try again.' }
}

function rateLimitError(): ProfileError {
  return { type: 'rate-limit', message: 'GitHub API rate limit reached (60 requests/hour per IP). Wait a bit and try again.' }
}

function notFoundError(username: string): ProfileError {
  return { type: 'not-found', message: `No GitHub user named “${username}” was found.` }
}

export async function fetchProfile(
  username: string,
  signal?: AbortSignal,
): Promise<GitHubProfile> {
  const userUrl = `https://api.github.com/users/${encodeURIComponent(username)}`
  const reposUrl = `${userUrl}/repos?per_page=100&sort=updated`

  let userResponse: Response
  try {
    userResponse = await fetch(userUrl, { signal, headers: API_HEADERS })
  } catch {
    throw networkError()
  }

  if (userResponse.status === 403) throw rateLimitError()
  if (userResponse.status === 404) throw notFoundError(username)
  if (!userResponse.ok) throw networkError()

  const user = (await userResponse.json()) as GitHubUser

  let repos: GitHubRepo[] = []
  try {
    const reposResponse = await fetch(reposUrl, { signal, headers: API_HEADERS })
    if (reposResponse.ok) {
      repos = (await reposResponse.json()) as GitHubRepo[]
    }
  } catch {
    // Repos are a nice-to-have; the profile still works without them.
  }

  return { user, repos }
}

const profileCache = new Map<string, GitHubProfile>()

export function getCachedProfile(username: string): GitHubProfile | null {
  return profileCache.get(username.toLowerCase()) ?? null
}

export function setCachedProfile(username: string, profile: GitHubProfile): void {
  profileCache.set(username.toLowerCase(), profile)
}
