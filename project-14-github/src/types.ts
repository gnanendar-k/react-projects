export interface GitHubUser {
  login: string
  name: string | null
  avatar_url: string
  bio: string | null
  location: string | null
  company: string | null
  blog: string | null
  followers: number
  following: number
  public_repos: number
  created_at: string
  html_url: string
}

export interface GitHubRepo {
  name: string
  description: string | null
  language: string | null
  stargazers_count: number
  forks_count: number
  html_url: string
  topics: string[]
  updated_at: string
  fork: boolean
}

export interface GitHubProfile {
  user: GitHubUser
  repos: GitHubRepo[]
}

export type ProfileErrorType = 'not-found' | 'rate-limit' | 'network'

export interface ProfileError {
  type: ProfileErrorType
  message: string
}
