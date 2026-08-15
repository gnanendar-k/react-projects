export interface Profile {
  name: string
  title: string
  bio: string
  location: string
}

export interface Skill {
  id: string
  name: string
  level: 'beginner' | 'intermediate' | 'advanced'
}

export interface Project {
  id: string
  name: string
  description: string
  tags: string[]
}

export interface SocialLink {
  id: string
  label: string
  href: string
}

export const profile: Profile = {
  name: 'Alex Rivera',
  title: 'Frontend Engineer',
  location: 'Lisbon, Portugal',
  bio: 'Builds fast, accessible interfaces with React and TypeScript. Previously shipped design systems for two startups; currently learning distributed frontend architecture one project at a time.',
}

export const skills: Skill[] = [
  { id: 'react', name: 'React', level: 'advanced' },
  { id: 'typescript', name: 'TypeScript', level: 'advanced' },
  { id: 'css', name: 'CSS', level: 'advanced' },
  { id: 'node', name: 'Node.js', level: 'intermediate' },
  { id: 'graphql', name: 'GraphQL', level: 'intermediate' },
  { id: 'testing', name: 'Testing', level: 'beginner' },
]

export const projects: Project[] = [
  {
    id: 'counter-playground',
    name: 'Counter Playground',
    description:
      'A small playground for counter state: increment, decrement, clamping bounds and a live action history.',
    tags: ['React', 'TypeScript', 'useState'],
  },
  {
    id: 'developer-profile',
    name: 'Developer Profile',
    description:
      'This page: a composable profile built from small reusable components with a light and dark theme.',
    tags: ['React', 'Composition', 'CSS variables'],
  },
  {
    id: 'expense-tracker',
    name: 'Expense Tracker',
    description:
      'Track expenses by category and month, with derived totals, filtering and sorting.',
    tags: ['React', 'Hooks', 'Derived state'],
  },
]

export const socialLinks: SocialLink[] = [
  { id: 'github', label: 'GitHub', href: 'https://github.com/' },
  { id: 'twitter', label: 'X / Twitter', href: 'https://x.com/' },
  { id: 'linkedin', label: 'LinkedIn', href: 'https://linkedin.com/' },
]
