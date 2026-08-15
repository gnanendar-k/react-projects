# Building Developer Profile — from basics to advanced

This walkthrough explains how this project is built, from the React + Vite fundamentals up to the composition and data-flow patterns it uses. Each section names the concept, shows the real code with its file path, and explains why it is built that way. Start at Section 1 if this is your first project; skim to Sections 3 and 4 if you already know JSX and props. The project is intentionally small — no context providers or state libraries here. The "advanced" part is the discipline of splitting a page into small, typed, presentational components.

## 1. Basics — the foundation

### 1.1 Entry point and mounting

React starts in `src/main.tsx` — the only file that talks to the DOM directly:

```tsx
// src/main.tsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
```

- `createRoot(...)` attaches React to the `#root` div declared in `index.html:10`; `StrictMode` is a dev-only wrapper that double-invokes render functions to surface bugs early.
- `import './index.css'` pulls global CSS through Vite.

### 1.2 A component is just a function

`App` is a plain function that returns JSX:

```tsx
// src/App.tsx:11-36
function App() {
  const [theme, setTheme] = useState<Theme>('dark')
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null)

  function toggleTheme() {
    setTheme((current) => (current === 'light' ? 'dark' : 'light'))
  }
  ...
  return (
    <div className="app" data-theme={theme}>
      <Header theme={theme} onToggleTheme={toggleTheme} />
      ...
    </div>
  )
}
```

### 1.3 Props flow top-down

The Profile section shows the pattern in miniature:

```tsx
// src/components/Profile/Profile.tsx
function ProfileSection({ profile, links }: ProfileSectionProps) {
  return (
    <section className="profile-section" aria-label="Profile">
      <Avatar name={profile.name} />
      <Bio profile={profile} />
      <SocialLinks links={links} />
    </section>
  )
}
```

`App` passes `profile` and `socialLinks` into `ProfileSection` (`src/App.tsx:27`), which slices the data into the pieces each child needs.

### 1.4 Typed data

All content lives in one file, separated from components:

```ts
// src/data/profile.ts:14-19
export interface Project {
  id: string
  name: string
  description: string
  tags: string[]
}
```

Components import the type only — `import type { Project } from './data/profile'` in `src/App.tsx:2` — keeping components purely presentational.

## 2. State and interaction

### 2.1 useState

The app has exactly two pieces of state, both in `App`: `theme` (`'light' | 'dark'`, default `'dark'`, `src/App.tsx:12`) and `selectedProjectId` (`string | null`, default none, `src/App.tsx:13`). Note the functional updater in `toggleTheme`:

```tsx
setTheme((current) => (current === 'light' ? 'dark' : 'light'))
```

Reading the previous value instead of the closed-over one avoids stale-state bugs.

### 2.2 Lifting state up

`Header` needs to change the theme, but the theme lives in `App`. `App` owns the state and passes down a callback:

```tsx
// src/components/Header/Header.tsx:8-16
...
<button type="button" className="header__theme-toggle" onClick={onToggleTheme}>
  {theme === 'light' ? 'Switch to dark' : 'Switch to light'}
</button>
```

`Header` never calls `setTheme`; it just invokes the `onToggleTheme` prop. The same pattern connects `ProjectCard` clicks up to `App` via `onSelectProject` (`src/components/Projects/Projects.tsx:20`).

### 2.3 Deriving display state

`Projects` turns the selected id into a boolean per card:

```tsx
// src/components/Projects/Projects.tsx:15-22
{projects.map((project) => (
  <ProjectCard
    key={project.id}
    project={project}
    selected={project.id === selectedProjectId}
    onSelect={onSelectProject}
  />
))}
```

No extra state stores which card is selected — it is derived by comparing ids. `ProjectCard` uses it for the class name and `aria-pressed` (`src/components/Projects/ProjectCard.tsx:13-14`).

## 3. Deeper patterns

### 3.1 The `key` prop

Every list render supplies `key` from a stable id: `key={skill.id}` (`src/components/Skills/Skills.tsx:14`), `key={link.id}` (`src/components/Profile/SocialLinks.tsx:10`), `key={project.id}` (`src/components/Projects/Projects.tsx:17`). React needs `key` to reconcile list items across renders; the data's own `id` keeps identity stable, unlike the array index.

### 3.2 Reusable leaf components

Small pieces are generic over their props. `Avatar` derives its initials from the name it receives:

```tsx
// src/components/Profile/Avatar.tsx:5-18
function Avatar({ name }: AvatarProps) {
  const initials = name
    .split(' ')
    .map((part) => part[0])
    .filter(Boolean)
    .join('')
    .slice(0, 2)
    .toUpperCase()
  ...
}
```

These "adapter" components take a simple prop and compute presentation detail internally — `Skill` does the same, building a modifier class from the data: ``const levelClass = `skill__level skill__level--${skill.level}` `` (`src/components/Skills/Skill.tsx:8`).

### 3.3 BEM naming and one CSS file per component

Classes follow `block__element--modifier` (e.g. `project-card`, `project-card__name`, `project-card--selected` in `src/components/Projects/ProjectCard.tsx:11-13`). Each component folder ships its own CSS — `Header.css`, `Profile.css`, `Skills.css`, `Projects.css`. The global layer (`src/index.css`) only holds variables, resets, and theme overrides.

### 3.4 Theming with CSS custom properties

The theme switch is pure CSS. Variables are defined on `:root` for light:

```css
/* src/index.css:1-17 */
:root {
  color-scheme: light;
  --bg: #f7f8fa;
  --surface: #ffffff;
  --text: #1a1d21;
  --accent: #2563eb;
}

[data-theme='dark'] {
  color-scheme: dark;
  --bg: #111418;
  --surface: #1a1f26;
  --text: #e6e8eb;
  --accent: #60a5fa;
}
```

`App` sets `data-theme={theme}` on the root div (`src/App.tsx:24`), and components read variables like `var(--surface)` (`src/components/Projects/Projects.css:23`). Flipping the attribute re-skins everything with no per-component logic.

## 4. Architecture and data flow

State flows one way; all of it is owned by `App`:

```
App (owns theme, selectedProjectId)
├── Header            (receives theme + onToggleTheme callback)
├── ProfileSection    (receives profile, socialLinks)
│   ├── Avatar        (receives name)
│   ├── Bio           (receives profile)
│   └── SocialLinks   (receives links array)
├── Skills            (receives skills array)
│   └── SkillItem     (receives one skill)
└── Projects          (receives projects, selectedProjectId, onSelectProject)
    └── ProjectCard   (receives project, selected, onSelect)
```

Rules this code follows, and good rules to copy:

1. State lives as high as it is needed (`src/App.tsx:12-13`), then passes down.
2. Leaf components never mutate data; they only render it.
3. Parents communicate up through callbacks (`onToggleTheme`, `onSelectProject`).
4. Data and types are isolated in `src/data/profile.ts`, so components contain no content and stay reusable.

Because the app is small, this is done with plain props — no context or external state library. If `theme` or `selectedProjectId` were needed by many unrelated parts of the tree, the next step would be React Context or `useReducer`; adding them now would be over-engineering.

## 5. Taking it further

- `Theme` is defined and exported from `src/components/Header/Header.tsx:1` and imported by `App`. As the app grows, move shared domain types into `src/data/profile.ts` next to the data.
- `toggleTheme` has no persistence — it resets on refresh. Wrap the `useState` initializer with `localStorage` for a persistence lesson.
- The project list is static in `src/data/profile.ts`. Replacing the `projects` import with `useEffect` + `fetch` adds async state handling without changing any rendering component.
- `ProjectCard` only shows a "Selected" badge; extend it to expand details or navigate with React Router's `useNavigate` without changing its props contract.
- The level colors in `src/components/Skills/Skills.css:33-42` are hard-coded; moving them into CSS variables would make them theme-aware.
- Extract `toggleTheme` into a small `useTheme` custom hook to practice hooks composition.

Every one of these builds on patterns already present here, so the "advanced" version of this app is an evolution of this one, not a rewrite.