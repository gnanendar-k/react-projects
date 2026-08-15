# Developer Profile

A static, single-page developer profile built with React 19 and TypeScript: a composable Header, Profile, Skills, and Projects section driven by typed data, with a light/dark theme toggle and clickable project cards.

## Features

- Light/dark theme toggle: theme lives in `App` state and is applied to the whole tree via a `data-theme` attribute (`src/App.tsx:24`, `src/index.css:19`).
- Profile section composed from small pieces: `Avatar`, `Bio`, and `SocialLinks` (`src/components/Profile/Profile.tsx`).
- Skills list where each skill's level (`beginner` / `intermediate` / `advanced`) gets its own modifier class and color (`src/components/Skills/Skill.tsx`, `src/components/Skills/Skills.css:33`).
- Project grid with click-to-select cards: the selected card gets an accent border, an `aria-pressed` state, and a "Selected" badge (`src/components/Projects/ProjectCard.tsx`).
- All content is data-driven from typed data and interfaces in `src/data/profile.ts` — no hard-coded markup per skill or project.
- Accessibility basics: `aria-label`, `aria-labelledby`, `aria-pressed`, and `role="img"` on the avatar (`src/components/Profile/Avatar.tsx:15`).
- BEM-style CSS class naming (`block__element--modifier`) with CSS custom properties for theming (`src/index.css`, `src/App.css`).

## Run it

```
npm install
npm run dev
```

Other scripts (`package.json`): `npm run build` (type-check then bundle), `npm run lint` (oxlint), `npm run preview`.

## Key files

| Path | What it does |
| --- | --- |
| `src/main.tsx` | Entry point; mounts `<App />` into `#root` inside `StrictMode`. |
| `src/App.tsx` | Root component; owns `theme` and `selectedProjectId` state, composes all sections. |
| `src/data/profile.ts` | Type definitions (`Profile`, `Skill`, `Project`, `SocialLink`) and all the data. |
| `src/components/Header/Header.tsx` | Top bar with brand name and theme toggle button. |
| `src/components/Profile/*` | Avatar, bio, and social links, wrapped by `ProfileSection`. |
| `src/components/Skills/*` | Skills list and one `SkillItem` per skill. |
| `src/components/Projects/*` | Project grid and the selectable `ProjectCard`. |
| `src/index.css` | Global styles, CSS variables, and the `[data-theme='dark']` override. |
| `vite.config.ts` | Vite config; only the React plugin. |

## Architecture

`App` is the single source of state: it holds `theme` and `selectedProjectId`, passes data and callbacks down, and lets `Header` and `Projects` report back via callbacks. Everything else is presentational — components receive props and render, importing only types and data from `src/data/profile.ts`. Styling uses CSS custom properties so switching `data-theme` on the root `.app` element re-skins the whole page.

```
src/
├── main.tsx
├── App.tsx
├── index.css
├── App.css
├── data/
│   └── profile.ts
└── components/
    ├── Header/   (Header.tsx, Header.css)
    ├── Profile/  (Profile, Avatar, Bio, SocialLinks + css)
    ├── Skills/   (Skills, Skill + css)
    └── Projects/ (Projects, ProjectCard + css)
```

## Docs

See [docs/BUILDING.md](docs/BUILDING.md) for a basics-to-advanced walkthrough of how this app is built.
